# SDK workflow

- Assign independent changes to `sdk_php`, `sdk_python`, `sdk_typescript`, and `sdk_go`. Use `contract_reviewer` for cross-SDK review.
- Keep changes scoped to the requested SDKs and shared contract.
- Keep detailed documentation in `docs/`. Keep package READMEs focused on installation and the first request.
- Keep OpenAPI snapshots and operation mappings in `spec/`. Change generators before regenerating their outputs.
- Use shared fixtures and injected HTTP transports for repeatable tests. Keep credentials and real customer data out of the repository.
- Keep request, response, and pagination behavior aligned across SDKs. Update examples and docs with behavior changes.
- Require 100% coverage for each SDK, including generated methods. Run all four SDK checks for shared changes.
- See [development checks](../docs/development.md) for commands and metrics.
