<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

trait Resources
{
    public function accounts(): \SmartLombard\Sdk\Resource\Accounts
    {
        return new \SmartLombard\Sdk\Resource\Accounts($this->call(...));
    }

    public function adChannels(): \SmartLombard\Sdk\Resource\AdChannels
    {
        return new \SmartLombard\Sdk\Resource\AdChannels($this->call(...));
    }

    public function bankCards(): \SmartLombard\Sdk\Resource\BankCards
    {
        return new \SmartLombard\Sdk\Resource\BankCards($this->call(...));
    }

    public function cash(): \SmartLombard\Sdk\Resource\Cash
    {
        return new \SmartLombard\Sdk\Resource\Cash($this->call(...));
    }

    public function categories(): \SmartLombard\Sdk\Resource\Categories
    {
        return new \SmartLombard\Sdk\Resource\Categories($this->call(...));
    }

    public function clientDocuments(): \SmartLombard\Sdk\Resource\ClientDocuments
    {
        return new \SmartLombard\Sdk\Resource\ClientDocuments($this->call(...));
    }

    public function documentTypes(): \SmartLombard\Sdk\Resource\DocumentTypes
    {
        return new \SmartLombard\Sdk\Resource\DocumentTypes($this->call(...));
    }

    public function elementaryOperations(): \SmartLombard\Sdk\Resource\ElementaryOperations
    {
        return new \SmartLombard\Sdk\Resource\ElementaryOperations($this->call(...));
    }

    public function entities(): \SmartLombard\Sdk\Resource\Entities
    {
        return new \SmartLombard\Sdk\Resource\Entities($this->call(...));
    }

    public function gems(): \SmartLombard\Sdk\Resource\Gems
    {
        return new \SmartLombard\Sdk\Resource\Gems($this->call(...));
    }

    public function goods(): \SmartLombard\Sdk\Resource\Goods
    {
        return new \SmartLombard\Sdk\Resource\Goods($this->call(...));
    }

    public function images(): \SmartLombard\Sdk\Resource\Images
    {
        return new \SmartLombard\Sdk\Resource\Images($this->call(...));
    }

    public function integration(): \SmartLombard\Sdk\Resource\Integration
    {
        return new \SmartLombard\Sdk\Resource\Integration($this->call(...));
    }

    public function legalPersons(): \SmartLombard\Sdk\Resource\LegalPersons
    {
        return new \SmartLombard\Sdk\Resource\LegalPersons($this->call(...));
    }

    public function metals(): \SmartLombard\Sdk\Resource\Metals
    {
        return new \SmartLombard\Sdk\Resource\Metals($this->call(...));
    }

    public function naturalPersons(): \SmartLombard\Sdk\Resource\NaturalPersons
    {
        return new \SmartLombard\Sdk\Resource\NaturalPersons($this->call(...));
    }

    public function operations(): \SmartLombard\Sdk\Resource\Operations
    {
        return new \SmartLombard\Sdk\Resource\Operations($this->call(...));
    }

    public function pawnGoods(): \SmartLombard\Sdk\Resource\PawnGoods
    {
        return new \SmartLombard\Sdk\Resource\PawnGoods($this->call(...));
    }

    public function pawnTickets(): \SmartLombard\Sdk\Resource\PawnTickets
    {
        return new \SmartLombard\Sdk\Resource\PawnTickets($this->call(...));
    }

    public function storages(): \SmartLombard\Sdk\Resource\Storages
    {
        return new \SmartLombard\Sdk\Resource\Storages($this->call(...));
    }

    public function tariffs(): \SmartLombard\Sdk\Resource\Tariffs
    {
        return new \SmartLombard\Sdk\Resource\Tariffs($this->call(...));
    }

    public function workplaces(): \SmartLombard\Sdk\Resource\Workplaces
    {
        return new \SmartLombard\Sdk\Resource\Workplaces($this->call(...));
    }

}
