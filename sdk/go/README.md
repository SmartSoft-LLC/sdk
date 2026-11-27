# SmartLombard SDK for Go

Официальный SDK для Go 1.22+ с категориями API SmartLombard. Автор - Distemi, лицензия MIT. Пакет пока не опубликован.

## Установка из клона

Клонируйте репозиторий, создайте отдельный каталог приложения и подключите модуль через `replace`. Здесь `SDK_REPO` - абсолютный путь к клону.

```sh
mkdir my-app && cd my-app
go mod init example.com/my-app
go mod edit -require=github.com/distemi/smartlombard-sdk-go@v0.0.0
go mod edit -replace=github.com/distemi/smartlombard-sdk-go="$SDK_REPO/sdk/go"
```

Сохраните пример ниже как `main.go`, задайте `SMARTLOMBARD_ACCESS_TOKEN`, затем выполните:

```sh
go mod tidy
go run .
```

## Первый запрос

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/distemi/smartlombard-sdk-go"
)

func main() {
	client := smartlombard.NewClient(os.Getenv("SMARTLOMBARD_ACCESS_TOKEN"))
	result, err := client.PawnTickets.Get(context.Background(), "123", nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result.Result))
}
```

Храните выданный токен в переменной окружения или защищённом хранилище и повторно используйте его между запусками. По документации API выдавать токен можно не чаще одного раза за 20 минут.

[Руководство](https://github.com/SmartSoft-LLC/sdk/blob/main/docs/go.md) - [Запускаемый пример](https://github.com/SmartSoft-LLC/sdk/blob/main/sdk/go/examples/integration/main.go)
