#!/usr/bin/env python3
"""Generate Python SDK resources and endpoint docs from the shared OpenAPI contract."""
from __future__ import annotations
import argparse, json, re
from collections import defaultdict
from pathlib import Path
from contract import load_spec, success_response_schema
ROOT = Path(__file__).resolve().parents[2]
SPEC = ROOT / 'spec/upstream.json'
MAPPING = ROOT / 'spec/operations.json'
PACKAGE = ROOT / 'sdk/python'
RESOURCES = PACKAGE / 'src/smartlombard_sdk/resources'
CLIENT_RESOURCES = PACKAGE / 'src/smartlombard_sdk/_resources.py'
DOC = PACKAGE / 'docs/endpoints.md'
TYPES = PACKAGE / 'src/smartlombard_sdk/schema_types.py'
METHODS = {'get','post','put','patch','delete','head','options','trace'}
SERVERS = {
'https://online.smartlombard.ru/api/exchange/v1':'ApiServer.EXCHANGE',
'https://goods.api.smartlombard.ru/api/exchange/v1':'ApiServer.GOODS',
'https://online.smartlombard.ru':'ApiServer.STATUS',
}
def snake(value:str)->str:
    value = re.sub(r'([a-z0-9])([A-Z])',r'\1_\2',value)
    return re.sub(r'[^a-zA-Z0-9]+','_',value).strip('_').lower()
def camel(value:str)->str: return ''.join(p.capitalize() for p in value.split('_'))

def resolve(spec, value):
    while isinstance(value, dict) and '$ref' in value:
      node=spec
      for part in value['$ref'].removeprefix('#/').split('/'):
        node=node[part.replace('~1','/').replace('~0','~')]
      value=node
    return value

def python_type(spec, schema):
    nullable=schema.get('nullable') is True or ('example' in schema and schema['example'] is None)
    alternatives = schema.get('oneOf', schema.get('anyOf'))
    if alternatives:
      value = ' | '.join(python_type(spec, option) for option in alternatives)
      return f'{value} | None' if nullable else value
    if '$ref' in schema:
      ref=schema['$ref'].removeprefix('#/').split('/')
      value=camel(snake(ref[2])) if len(ref)==3 and ref[:2]==['components','schemas'] else python_type(spec, resolve(spec, schema))
      return f'{value} | None' if nullable else value
    if schema.get('enum') == [None]:
      return 'None'
    if schema.get('enum') and all(isinstance(x, (str, int)) for x in schema['enum']):
      value='Literal['+', '.join(repr(x) for x in schema['enum'])+']'
      return f'{value} | None' if nullable else value
    kind=schema.get('type')
    if kind=='array': value=f"list[{python_type(spec, schema.get('items', {}))}]"
    elif kind=='object':
      value=f"dict[str, {python_type(spec, schema['additionalProperties'])}]" if 'additionalProperties' in schema else 'dict[str, Any]'
    else: value={'integer':'int','number':'int | float','boolean':'bool','string':'str'}.get(kind,'Any')
    return f'{value} | None' if nullable else value

def render_types(spec, operations):
    lines=['"""OpenAPI-derived, non-validating types for common API payloads."""',
           'from __future__ import annotations', '', 'from typing import Any, Literal, Required, TypedDict', '', 'JsonObject = dict[str, Any]', '']
    for name, schema in spec['components']['schemas'].items():
      if 'enum' in schema:
        enum_type=python_type(spec,schema)
        if enum_type.startswith('Literal['): lines += [f'{camel(snake(name))} = {enum_type}', '']
        continue
      props=schema.get('properties')
      if schema.get('type')!='object' or not props: continue
      class_name=camel(snake(name))
      required=set(schema.get('required', []))
      required_props=[(field,value) for field,value in props.items() if field in required]
      optional_props=[(field,value) for field,value in props.items() if field not in required]
      if required_props:
        lines += [f'class _Required{class_name}(TypedDict):']
        lines += [f'    {field}: Required[{python_type(spec, value)}]' for field,value in required_props]
        lines += ['', f'class {class_name}(_Required{class_name}, total=False):']
      else:
        lines += [f'class {class_name}(TypedDict, total=False):']
      lines += [f'    {field}: {python_type(spec, value)}' for field,value in optional_props] or ['    pass']
      lines.append('')
    lines += ['class PawnTicketResponse(TypedDict, total=False):', '    pawn_ticket: PawnTicket', '',
              'class PawnTicketListResponse(TypedDict, total=False):', '    pawn_tickets: list[PawnTicket]', '',
              'class NaturalPersonResponse(TypedDict, total=False):', '    client_natural_person: NaturalPerson', '',
              'class NaturalPersonsListResponse(TypedDict, total=False):', '    clients_natural_persons: list[NaturalPerson]', '',
              'class GoodsListResponse(TypedDict, total=False):', '    goods: list[Good]', '']
    for operation in operations:
      if operation.get('response_fields'):
        name=camel(operation['category'])+camel(operation['action'])+'Result'
        lines += [f'class {name}(TypedDict, total=False):']
        lines += [f'    {field}: {python_type(spec, schema)}' for field,schema in operation['response_fields']]
        lines.append('')
      if not operation['query_fields']: continue
      name=camel(operation['category'])+camel(operation['action'])+'Query'
      lines += [f'class {name}(TypedDict, total=False):']
      for field,schema in operation['query_fields']:
        lines.append(f'    {field}: {python_type(spec,schema)}')
      lines.append('')
    return '\n'.join(lines)+'\n'

def pagination(spec, params):
    names=[]
    for parameter in params:
      parameter=resolve(spec,parameter)
      if parameter.get('in')=='query': names.append(parameter.get('name'))
    if 'page' in names and 'limit' in names: return ('page','Pagination-NextPage')
    if 'offset' in names and 'limit' in names: return ('offset',None)
    return None

def response_list_key(spec, operation):
    schema=resolve(spec,operation.get('responses',{}).get('200',{}).get('content',{}).get('application/json',{}).get('schema',{}))
    result=resolve(spec,schema.get('properties',{}).get('result',{}))
    path=[]
    while result.get('type') == 'object':
      properties=result.get('properties',{})
      keys=[key for key,value in properties.items() if resolve(spec,value).get('type')=='array']
      if len(keys)==1:
        return (*path,keys[0])
      nested=properties.get('result')
      if nested is None:
        break
      path.append('result')
      result=resolve(spec,nested)
    return None

def response_item_type(spec, operation, keys):
    schema=resolve(spec,operation.get('responses',{}).get('200',{}).get('content',{}).get('application/json',{}).get('schema',{}))
    result=resolve(spec,schema.get('properties',{}).get('result',{}))
    for key in keys:
      result=resolve(spec,result.get('properties',{}).get(key,{}))
    item=result.get('items',{})
    ref=item.get('$ref','').removeprefix('#/').split('/')
    return camel(snake(ref[2])) if len(ref)==3 and ref[:2]==['components','schemas'] else 'JsonObject'

def request_body_type(spec, operation):
    body=operation.get('requestBody',{}).get('content',{}).get('application/json',{}).get('schema',{})
    ref=body.get('$ref','').removeprefix('#/').split('/')
    return camel(snake(ref[2])) if len(ref)==3 and ref[:2]==['components','schemas'] else None

def query_fields(spec, params):
    fields={}
    for parameter in params:
      parameter=resolve(spec,parameter)
      if parameter.get('in')=='query': fields[snake(parameter['name'])]=parameter.get('schema',{})
    return sorted(fields.items())
def main()->None:
    parser=argparse.ArgumentParser(description=__doc__); parser.add_argument('--check',action='store_true'); options=parser.parse_args()
    spec=load_spec(SPEC); mappings=json.loads(MAPPING.read_text())
    expected={(m.upper(),p) for p,item in spec['paths'].items() for m in item if m.lower() in METHODS}
    map_by={(x['method'],x['path']):x for x in mappings}
    if len(map_by) != len(mappings): raise ValueError('Duplicate operation mapping')
    if set(map_by)!=expected: raise ValueError(f'Operation mapping mismatch missing={expected-set(map_by)} stale={set(map_by)-expected}')
    operations=[]
    for path, item in spec['paths'].items():
      for method, op in item.items():
        if method.lower() not in METHODS or (method.upper(),path)==('POST','/auth/access_token'): continue
        record=map_by[(method.upper(),path)]
        server_urls=[s['url'] for s in op.get('servers',spec.get('servers',[]))]
        if len(server_urls)!=1 or server_urls[0] not in SERVERS: raise ValueError(f'Unknown server: {server_urls}')
        combined={}
        for parameter in item.get('parameters',[])+op.get('parameters',[]):
          while '$ref' in parameter:
            node=spec
            for part in parameter['$ref'].removeprefix('#/').split('/'):
              node=node[part.replace('~1','/').replace('~0','~')]
            parameter=node
          combined[(parameter.get('name'),parameter.get('in'))]=parameter
        params=[parameter['name'] for parameter in combined.values() if parameter.get('in')=='path']
        placeholders=re.findall(r'\{([^}]+)\}',path)
        if sorted(params)!=sorted(placeholders): raise ValueError(f'Path parameter mismatch {path}: {params} vs {placeholders}')
        body=op.get('requestBody') is not None
        body_type=request_body_type(spec,op) if body else None
        response_schema=success_response_schema(spec,op)
        result_schema=resolve(spec,response_schema.get('properties',{}).get('result',{}))
        response_fields=list(result_schema.get('properties',{}).items()) if method.lower() != 'get' else []
        parameters=item.get('parameters',[])+op.get('parameters',[])
        list_key=response_list_key(spec,op)
        query_argument=record.get('query_argument')
        if query_argument and (query_argument, 'query') not in combined:
          raise ValueError(f'Query argument {query_argument} is absent for {method.upper()} {path}')
        operations.append({'method':method.upper(),'path':path,'category':record['category'],'action':snake(record['action']),'server':SERVERS[server_urls[0]],'params':placeholders,'query_argument':query_argument,'body':body,'body_type':body_type,'auth':bool(op.get('security')),'summary':op.get('summary',''),'pagination':pagination(spec,parameters),'result_key':list_key,'item_type':response_item_type(spec,op,list_key) if list_key else None,'query_fields':query_fields(spec,parameters),'response_fields':response_fields})
    grouped=defaultdict(list)
    for op in operations: grouped[op['category']].append(op)
    outputs={};
    for category, ops in grouped.items():
      methods=[]; seen=set(); required_types={'JsonObject'}
      for op in ops:
        name=op['action']
        if name in seen: raise ValueError(f'Method collision {category}.{name}')
        seen.add(name)
        arguments=op['params']+([op['query_argument']] if op['query_argument'] else [])
        method_args=[f"{snake(p)}: str | int" for p in arguments]
        if op['body']:
          method_args.append(f"body: JsonObject | {op['body_type']}" if op['body_type'] else 'body: JsonObject')
        query_type=camel(category)+camel(name)+'Query'
        method_args.append(f'*, query: dict[str, object] | {query_type} | None = None' if op['query_fields'] else '*, query: dict[str, object] | None = None')
        encoded=op['path']
        for p in op['params']: encoded=encoded.replace('{'+p+'}', "{quote(str("+snake(p)+"), safe=\"\")}")
        response_type = 'JsonObject'
        if category == 'pawn_tickets' and name == 'get': response_type = 'PawnTicketResponse'
        elif category == 'pawn_tickets' and name == 'list': response_type = 'PawnTicketListResponse'
        elif category == 'natural_persons' and name == 'get': response_type = 'NaturalPersonResponse'
        elif category == 'natural_persons' and name == 'list': response_type = 'NaturalPersonsListResponse'
        elif category == 'goods' and name == 'list': response_type = 'GoodsListResponse'
        elif op['response_fields']: response_type = camel(category)+camel(name)+'Result'
        required_types.add(response_type)
        if op['query_fields']: required_types.add(query_type)
        if op['body_type']: required_types.add(op['body_type'])
        methods += [f"    def {name}({', '.join(['self']+method_args)}) -> ApiResponse[{response_type}]:", f'        """{op["summary"].replace(chr(34), chr(39))}"""', f"        path = f'{encoded}'"]
        if op['query_argument']:
          methods += ["        query = dict(query or {})", f"        query[{op['query_argument']!r}] = {snake(op['query_argument'])}"]
        methods += [f"        return self._call('{op['method']}', path, query=query, body={'body' if op['body'] else 'None'}, server={op['server']}, authenticated={op['auth']})", '']
        if not op['body'] and op['method']=='GET' and op['pagination'] and op['result_key']:
          mode,header=op['pagination']
          required_types.add(op['item_type'])
          iterator_name='iterate' if name=='list' else 'iterate_'+name
          parameters=[f"{snake(p)}: str | int" for p in arguments]
          iterator_args=["self", *parameters, f"*, query: dict[str, object] | {query_type} | None = None"]
          call_args=', '.join(snake(p) for p in arguments)
          fetch=f"lambda *, query: self.{name}({call_args}, query=query)" if call_args else f"self.{name}"
          result_key=op['result_key'][0] if len(op['result_key'])==1 else op['result_key']
          methods += [f"    def {iterator_name}({', '.join(iterator_args)}) -> Iterator[{op['item_type']}]:", '        """Yield list records page by page when iteration requests them."""', f"        yield from iterate_pages({fetch}, query=query, mode={mode!r}, result_key={result_key!r}, next_header={header!r})", '']
      if category=='images':
        required_types.add('JsonObject')
        upload_result = 'ImagesUploadResult' if any(op['action'] == 'upload' and op['response_fields'] for op in ops) else 'JsonObject'
        required_types.add(upload_result)
        methods += [f"    def upload_file(self, file: str | os.PathLike[str] | BinaryIO, *, type: Literal['pawn_good', 'client_file', 'client_avatar'], object_id: int, workplace_id: int | None = None, filename: str | None = None, content_type: str | None = None) -> ApiResponse[{upload_result}]:",
                    '        """Upload file bytes with the API-required object metadata."""',
                    "        if type not in {'pawn_good', 'client_file', 'client_avatar'}:",
                    "            raise ValueError('Unsupported image type.')",
                    "        if isinstance(object_id, bool) or not isinstance(object_id, int) or object_id < 1:",
                    "            raise ValueError('object_id must be a positive integer.')",
                    "        if type in {'client_file', 'client_avatar'} and (isinstance(workplace_id, bool) or not isinstance(workplace_id, int) or workplace_id < 1):",
                    "            raise ValueError('workplace_id is required for client files and avatars.')",
                    "        query = {'type': type, 'object_id': object_id}",
                    "        if workplace_id is not None:",
                    "            if isinstance(workplace_id, bool) or not isinstance(workplace_id, int) or workplace_id < 1:",
                    "                raise ValueError('workplace_id must be a positive integer.')",
                    "            query['workplace_id'] = workplace_id",
                    "        return self._call('POST', '/image/upload', query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True, files={'file': (file, filename, content_type)})", '']
      class_name=camel(category)
      common_imports='from collections.abc import Iterator\nfrom urllib.parse import quote\n'
      if category=='images': common_imports+='import os\nfrom typing import BinaryIO, Literal\n'
      content='from __future__ import annotations\n\n'+common_imports+'\nfrom smartlombard_sdk._base import Resource\nfrom smartlombard_sdk.models import ApiResponse\nfrom smartlombard_sdk.pagination import iterate_pages\nfrom smartlombard_sdk.schema_types import '+', '.join(sorted(required_types))+'\nfrom smartlombard_sdk.servers import ApiServer\n\n\nclass '+class_name+'(Resource):\n'+('\n'.join(methods) if methods else '    pass\n')
      outputs[RESOURCES/f'{category}.py']=content
    imports=[]; attrs=[]
    for cat in sorted(grouped):
      name=snake(cat); cls=camel(cat); imports.append(f'from smartlombard_sdk.resources.{cat} import {cls}'); attrs.append(f'    {name}: {cls}')
    content='from __future__ import annotations\n\n'+'\n'.join(imports)+'\n\n\nclass ResourceCollection:\n'+ '\n'.join(attrs)+'\n\n    def __init__(self, transport):\n'+''.join(f'        self.{snake(cat)} = {camel(cat)}(transport)\n' for cat in sorted(grouped))
    outputs[CLIENT_RESOURCES]=content
    outputs[TYPES]=render_types(spec, operations)
    docs=['# API endpoints','','Список ресурсов и операций, сопоставленных общей OpenAPI-спецификации.','','| Вызов | HTTP | Путь | Сервер |','|---|---|---|---|']
    for op in operations:
      args=[snake(p) for p in op['params']+([op['query_argument']] if op['query_argument'] else [])]
      if op['body']: args.append('body')
      args.append('query=...')
      docs.append(f"| `client.{op['category']}.{op['action']}({', '.join(args)})` | {op['method']} | `{op['path']}` | {op['server'].split('.')[1].lower()} |")
    outputs[DOC]='\n'.join(docs)+'\n'
    current=set(RESOURCES.glob('*.py'))-{RESOURCES/'__init__.py'}
    stale=current-set(p for p in outputs if p.parent==RESOURCES)
    changed=[str(p.relative_to(ROOT)) for p,v in outputs.items() if not p.is_file() or p.read_text()!=v]+[str(p.relative_to(ROOT)) for p in stale]
    if options.check:
      if changed: parser.exit(1,'Generated files out of date:\n'+'\n'.join(changed)+'\n')
      print('Generated files are up to date')
    else:
      for p,v in outputs.items(): p.parent.mkdir(parents=True,exist_ok=True); p.write_text(v)
      for p in stale: p.unlink()
    print(f'Generated {len(operations)} operations in {len(grouped)} resources')
if __name__=='__main__': main()
