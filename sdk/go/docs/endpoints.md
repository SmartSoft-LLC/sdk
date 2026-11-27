# Операции Go SDK

| Вызов | HTTP | Путь |
|---|---|---|
| `client.Accounts.List(ctx, query)` | GET | `/accounts` |
| `client.Accounts.Get(ctx, account_id, query)` | GET | `/accounts/{account_id}` |
| `client.AdChannels.List(ctx, query)` | GET | `/ad_channels` |
| `client.Auth.Authenticate(ctx, body, query)` | POST | `/auth/access_token` |
| `client.BankCards.List(ctx, client_id, query)` | GET | `/clients/natural_persons/{client_id}/bank_cards` |
| `client.BankCards.Create(ctx, client_id, body, query)` | POST | `/clients/natural_persons/{client_id}/bank_cards` |
| `client.BankCards.Get(ctx, client_id, bank_card_id, query)` | GET | `/clients/natural_persons/{client_id}/bank_cards/{bank_card_id}` |
| `client.BankCards.Update(ctx, bank_card_id, body, query)` | PUT | `/clients/natural_persons/bank_card/{bank_card_id}` |
| `client.Cash.Open(ctx, body, query)` | POST | `/cash/open` |
| `client.Cash.Close(ctx, body, query)` | POST | `/cash/close` |
| `client.Categories.List(ctx, query)` | GET | `/categories` |
| `client.Categories.Subcategories(ctx, category_id, query)` | GET | `/subcategories/{category_id}` |
| `client.Categories.JuniorSubcategories(ctx, category_id, subcategory_id, query)` | GET | `/junior_subcategories/{category_id}/{subcategory_id}` |
| `client.ClientDocuments.List(ctx, client_id, query)` | GET | `/clients/natural_persons/{client_id}/documents` |
| `client.ClientDocuments.Create(ctx, client_id, body, query)` | POST | `/clients/natural_persons/{client_id}/documents` |
| `client.ClientDocuments.Get(ctx, client_id, document_id, query)` | GET | `/clients/natural_persons/{client_id}/documents/{document_id}` |
| `client.ClientDocuments.Update(ctx, document_id, body, query)` | PUT | `/clients/natural_persons/documents/{document_id}` |
| `client.DocumentTypes.List(ctx, query)` | GET | `/document_types` |
| `client.ElementaryOperations.List(ctx, query)` | GET | `/elementary_operations` |
| `client.ElementaryOperations.Get(ctx, operation_id, query)` | GET | `/elementary_operations/{operation_id}` |
| `client.Entities.List(ctx, query)` | GET | `/entities` |
| `client.Entities.Get(ctx, entity_id, query)` | GET | `/entities/{entity_id}` |
| `client.Gems.List(ctx, query)` | GET | `/pawn_goods/jewelry_gems` |
| `client.Gems.Get(ctx, pawn_good_id, query)` | GET | `/pawn_goods/{pawn_good_id}/jewelry_gems` |
| `client.Goods.List(ctx, query)` | GET | `/goods` |
| `client.Images.Upload(ctx, query)` | POST | `/image/upload` |
| `client.Integration.Status(ctx, query)` | POST | `/status` |
| `client.LegalPersons.List(ctx, query)` | GET | `/clients/legal_persons` |
| `client.LegalPersons.Create(ctx, body, query)` | POST | `/clients/legal_persons` |
| `client.LegalPersons.Get(ctx, client_legal_person_id, query)` | GET | `/clients/legal_persons/{client_legal_person_id}` |
| `client.LegalPersons.Update(ctx, client_legal_id, body, query)` | PUT | `/clients/legal_persons/{client_legal_id}` |
| `client.LegalPersons.Contracts(ctx, client_id, query)` | GET | `/clients/legal_persons/{client_id}/contracts` |
| `client.Metals.List(ctx, query)` | GET | `/metals` |
| `client.Metals.Standards(ctx, metal_id, query)` | GET | `/metals/{metal_id}/metals_standarts` |
| `client.NaturalPersons.List(ctx, query)` | GET | `/clients/natural_persons` |
| `client.NaturalPersons.Create(ctx, body, query)` | POST | `/clients/natural_persons` |
| `client.NaturalPersons.Get(ctx, client_natural_person_id, query)` | GET | `/clients/natural_persons/{client_natural_person_id}` |
| `client.NaturalPersons.BonusesHistory(ctx, client_id, query)` | GET | `/clients/natural_persons/{client_id}/bonuses_history` |
| `client.NaturalPersons.Update(ctx, client_id, body, query)` | PUT | `/clients/natural_persons/{client_id}` |
| `client.NaturalPersons.Contracts(ctx, client_id, query)` | GET | `/clients/natural_persons/{client_id}/contracts` |
| `client.Operations.List(ctx, query)` | GET | `/operations` |
| `client.Operations.Get(ctx, operation_id, query)` | GET | `/operations/{operation_id}` |
| `client.Operations.CreatePawn(ctx, body, query)` | POST | `/pawn_tickets/operations` |
| `client.Operations.UpdatePawn(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}` |
| `client.Operations.CreateProlongation(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/prolongations` |
| `client.Operations.UpdateProlongation(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/prolongations` |
| `client.Operations.CreateRepledge(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/repledges` |
| `client.Operations.UpdateRepledge(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/repledges` |
| `client.Operations.CreateAdditional(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/additionals` |
| `client.Operations.UpdateAdditional(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/additionals` |
| `client.Operations.CreatePartialBuyout(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/partial_buyout` |
| `client.Operations.UpdatePartialBuyout(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/partial_buyout` |
| `client.Operations.CreatePartialBuyoutPawnGood(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/partial_buyout_pawn_good` |
| `client.Operations.UpdatePartialBuyoutPawnGood(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/partial_buyout_pawn_good` |
| `client.Operations.CreateBuyout(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/buyouts` |
| `client.Operations.UpdateBuyout(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/buyouts` |
| `client.Operations.CreateSendRealization(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/send_realization` |
| `client.Operations.UpdateSendRealization(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/send_realization` |
| `client.Operations.CreateSellRealization(ctx, pawn_ticket_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/operations/sell_realization` |
| `client.Operations.UpdateSellRealization(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/sell_realization` |
| `client.Operations.CreateWithdraw(ctx, pawn_ticket_id, pawn_good_id, body, query)` | POST | `/pawn_tickets/{pawn_ticket_id}/pawn_goods/{pawn_good_id}/operations/withdraw` |
| `client.Operations.UpdateWithdraw(ctx, operation_id, body, query)` | PUT | `/pawn_tickets/operations/{operation_id}/withdraw` |
| `client.PawnGoods.List(ctx, query)` | GET | `/pawn_goods` |
| `client.PawnGoods.Get(ctx, pawn_good_id, query)` | GET | `/pawn_goods/{pawn_good_id}` |
| `client.PawnGoods.Update(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}` |
| `client.PawnGoods.UpdateJewelry(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/jewelry` |
| `client.PawnGoods.UpdateVehicle(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/vehicle` |
| `client.PawnGoods.UpdatePhone(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/phone` |
| `client.PawnGoods.UpdateTabletEbook(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/tablet_ebook` |
| `client.PawnGoods.UpdateTvVideo(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/tv_video` |
| `client.PawnGoods.UpdateWatch(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/watch` |
| `client.PawnGoods.UpdatePhotoEquip(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/photo_equip` |
| `client.PawnGoods.UpdatePcComponent(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/pc_component` |
| `client.PawnGoods.UpdateLaptopNetbook(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/laptop_netbook` |
| `client.PawnGoods.UpdateHomeAppliance(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/home_appliance` |
| `client.PawnGoods.UpdateTool(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/tool` |
| `client.PawnGoods.UpdateClothes(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/clothes` |
| `client.PawnGoods.UpdateKidsClothes(ctx, pawn_good_id, body, query)` | PATCH | `/pawn_tickets/pawn_goods/{pawn_good_id}/kids_clothes` |
| `client.PawnTickets.List(ctx, query)` | GET | `/pawn_tickets` |
| `client.PawnTickets.Get(ctx, pawn_ticket_id, query)` | GET | `/pawn_tickets/{pawn_ticket_id}` |
| `client.PawnTickets.Goods(ctx, pawn_ticket_id, query)` | GET | `/pawn_tickets/{pawn_ticket_id}/pawn_goods` |
| `client.Storages.List(ctx, workplace_id, query)` | GET | `/storage_places` |
| `client.Tariffs.List(ctx, query)` | GET | `/tariffs` |
| `client.Workplaces.List(ctx, query)` | GET | `/workplaces` |
| `client.Workplaces.Get(ctx, workplace_id, query)` | GET | `/workplaces/{workplace_id}` |
