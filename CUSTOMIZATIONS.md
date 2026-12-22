# Cashow aanpassingen op TPoS 1.7

Deze branch (`cashow-1.7`) vertrekt van upstream tag `v1.7.3` (https://github.com/lnbits/tpos/releases/tag/v1.7.3)
en vereist LNbits 1.7.0 of hoger.

De aanpassingen op 1.5.0 staan in de branch `cashow`. Ze zijn hier niet gemerged,
maar functie per functie opnieuw opgezet, omdat upstream de code grondig herschikt heeft.

Volledig overzicht van de verschillen:

```bash
git diff v1.7.3..cashow-1.7
```

of https://github.com/cashowdev/tpos/compare/v1.7.3...cashow-1.7

---

## Niet overgenomen uit 1.5.0

| Aanpassing | Reden |
|---|---|
| Betaling meteen op betaald zetten bij validate | zit al in upstream 1.7.3 |
| ATM/NFC-wijzigingen uit cashow.8 | waren in cashow.12 al teruggedraaid |

---

## v1.7.3-cashow.1

### `config.json`

| # | Wijziging | Reden |
|---|---|---|
| 1 | Versie, naam, repo en korte omschrijving op de fork gezet | herkenbaar in LNbits als de Cashow-versie |
| 2 | Links naar `description.md` en `toc.md` wijzen naar de branch `cashow-1.7` | documentatie hoort bij deze versie |

### Betaalmethode `custom` (QR STICKER), backend

Tweede administratieve betaalmethode naast cash. De kassier bevestigt de betaling zelf.
Ze komt in dezelfde fiat wallet als cash en gebruikt dezelfde instelling "Allow cash settlement".

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `helpers.py` | `INTERNAL_FIAT_METHODS`, `INTERNAL_FIAT_PREFIXES` en `INTERNAL_FIAT_LABEL_COLORS` | één plek waar de administratieve methodes staan |
| 2 | `views_payments.py` | Invoice-aanmaak werkt op die lijst in plaats van op `"cash"`, met eigen label en `checking_id` `internal_custom_<hash>` | custom volgt dezelfde flow en blijft herkenbaar |
| 3 | `views_payments.py` | Validatie verhuisd naar `_validate_internal_fiat_invoice`, nieuwe route `.../custom/validate` | gedeelde controles; de ene route weigert betalingen van de andere |
| 4 | `tasks.py` | Methode `custom` wordt doorgegeven, en de tweede poging bij een mislukte verwerking geldt ook voor custom | anders gold die tweede poging alleen voor cash |
| 5 | `tests/` | Cash-test draait nu ook voor `custom`, plus een test op de tweede poging | |

### Betaalknoppen en wisselgeldhulp, frontend

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `static/components/payment-method-selector.js` | Lightning wordt "CLUB WALLET" (icoon `card_membership`), labels CASH en BANK toegevoegd, nieuwe knop QR STICKER (`custom`) | terminologie voor de club |
| 2 | `static/components/payment-method-selector.js` | Gewone fiat-QR-knop verwijderd | wordt niet gebruikt |
| 3 | `static/components/payment-method-selector.js` | Dialoog: knoppen onder elkaar. Winkelwagen: twee per rij, zonder valutateken | in de winkelwagen blijft zo meer plaats voor de bestelde items |
| 4 | `static/components/cash-dialog.js` | Wisselgeldhulp `tpos-cash-dialog` overgenomen uit 1.5.0-cashow.15 | |
| 5 | `templates/tpos/dialogs.html`, `templates/tpos/tpos.html` | Cash opent de wisselgeldhulp, `custom` het gewone bevestigingsscherm met titel QR STICKER | |
| 6 | `static/js/tpos.js` | `custom` als fiat-methode, en validatie via de route van de gekozen methode | |
| 7 | `tests/check_static_load.js` | `cash-dialog.js` toegevoegd aan de controle | |

BANK verschijnt, zoals in upstream 1.7.3, alleen in de wrapper-app (`?wrapper=true`) en als
kaartbetalingen via Stripe aanstaan voor de TPoS. In 1.5.0 volstond een fiat provider.

---

## v1.7.3-cashow.2

Alleen frontend. Geen server, geen migratie.

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `templates/tpos/_cart.html`, `templates/tpos/tpos.html` | Sats-bedragen weg uit de winkelwagen en boven het toetsenbord | club werkt in euro |
| 2 | `templates/tpos/dialogs.html` | Laatste betalingen tonen sats alleen nog als er geen fiatbedrag is | idem, een kassa in sats blijft bruikbaar |
| 3 | `templates/tpos/_cart.html`, `templates/tpos/tpos.html` | Tegels links uitgelijnd, aantalbadge `3em` (`.quickfixjohn`) | zoals in 1.5.0-cashow.15; de vaste 7 per rij is vervallen, de schuifregelaar van upstream bepaalt de grootte |
| 4 | `templates/tpos/_cart.html` | Checkout groen en 180px breed, ronde rode vuilbakknop, Hold Cart blijft ertussen staan | Hold Cart was in 1.5.0 verwijderd, hier bewust behouden |
| 5 | `templates/tpos/_cart.html` | `margin-bottom: 22px` op de knoppen in plaats van `:offset` | een tik net onder een knop valt niet door naar het product |
| 6 | `templates/tpos/_cart.html` | `margin-bottom: 96px` onder tegels en lijst | de knoppen bedekken het laatste item niet meer |
| 7 | `tests/e2e/tpos.spec.ts` | Selector van de tegels aangepast aan de linkse uitlijning | |

---

## v1.7.3-cashow.3

Alleen frontend. Geen server, geen migratie.

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `templates/tpos/_cart.html`, `static/js/tpos.js` | Pinknop linksboven in de winkelwagen. Vastgepind verdwijnt het kruisje en blijft de winkelwagen open na een betaling en bij een klik op Checkout | zoals in 1.5.0-cashow |
| 2 | `static/js/tpos.js` | De pin bestaat alleen boven 1024 px (`canPinCart`) | daaronder ligt de winkelwagen over de items |
| 3 | `templates/tpos/_cart.html`, `static/js/tpos.js` | Checkbox `Print dialog`, alleen als printen op de kassa aan staat | de operator kan de dialoog na een betaling per toestel uitzetten |
| 4 | `templates/tpos/_cart.html` | Filter verborgen met de klasse `hidden` | niet nodig op de terminals, de klasse weghalen brengt het terug |
| 5 | `static/js/tpos.js` | `created()` zet `lnbits.tpos.header` op `hidden` | de header is bij elke start verborgen, ook na een eerdere **Show Header** |
| 6 | `static/sounds/payment_confirmation.mp3`, `static/js/tpos.js` | Geluid bij een gelukte betaling en een ATM-uitbetaling | `showComplete(false)` bij het op een tab zetten: dat is nog geen betaling |

Voorkeuren in de localStorage van het toestel, dezelfde sleutels als in 1.5.0:

| Sleutel | Standaard |
|---|---|
| `cashow.tpos.<tpos-id>.printDialog` | `true` |
| `cashow.tpos.<tpos-id>.cartPinned` | `false` |

---

## v1.7.3-cashow.4

Alleen frontend. Geen server, geen migratie.

Nieuwe indeling van de betaalmodal. Eén raster met drie vakken (`main`, `summary`, `actions`) voor alle betaalmethodes.

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `static/css/payment-modal.css` (nieuw), `templates/tpos/tpos.html` | Alle opmaak van de modal in één bestand, geladen vanuit `tpos.html` | een rebase op upstream botst hier niet op |
| 2 | `templates/tpos/dialogs.html` | Modal tot 860 px breed. QR STICKER en Tap to Pay (`--solo`) blijven 440 px | die hebben geen linkerkolom |
| 3 | `static/components/payment-dialog.js` | Vanaf 600 px: QR-code links, bedrag en knoppen rechts. Smaller: onder elkaar | bedrag en QR-code samen zichtbaar, ook liggend |
| 4 | `static/components/cash-dialog.js` | Coupures links als tegels met aantal en minknop, bedrag en wisselgeld rechts. Rustigere kleuren | verminderen was niet duidelijk. De berekening is ongewijzigd |
| 5 | `static/components/payment-dialog.js`, `templates/tpos/dialogs.html` | De regel met de fooi staat er alleen als er een fooi is | het bedrag stond er anders twee keer |
| 6 | `static/js/tpos.js` | `tipAmountFormatted` in de munt van de kassa in plaats van in sats | staat naast een bedrag in euro. Wat naar de server gaat is ongewijzigd |
| 7 | `static/js/tpos.js` | `isMobileLandscaped` verwijderd | de CSS regelt liggend en staand zelf |

---

## v1.7.3-cashow.5

Alleen frontend. Geen server, geen migratie.

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `templates/tpos/_cart.html`, `templates/tpos/tpos.html` | Vuilbak, Hold Cart en Checkout even groot, klasse `cart-actions` | mooi uitgelijnd, ook op een telefoon |
| 2 | `templates/tpos/_cart.html` | Knop Clear cart weg uit de winkelwagen | dubbel met de vuilbak onder de items |
| 3 | `templates/tpos/_cart.html` | De drie knoppen staan er ook bij alleen een handmatig bedrag | anders is dat bedrag niet meer te wissen |
| 4 | `templates/tpos/_cart.html` | Bedrag iets kleiner en op één regel met de pin en het kruisje, marges rond de lijst weg | meer plaats voor de items op een liggend scherm |
| 5 | `templates/tpos/_cart.html` | Checkout verborgen zolang de winkelwagen vastgepind is | de winkelwagen staat dan altijd open, de knop doet niets |
| 6 | `static/components/payment-dialog.js` | Knop Copy invoice weg bij Lightning. Copy address bij onchain blijft | niet nodig voor Cashow |
| 7 | `tests/e2e/tpos.spec.ts` | Test kijkt naar de vuilbak in plaats van naar Clear cart | volgt wijziging 2 |

---

## v1.7.3-cashow.6

Alleen server. Geen migratie.

| # | Bestand | Wijziging | Reden |
|---|---|---|---|
| 1 | `views_payments.py` | Weigert een kaart met "Onvoldoende saldo…" (Cashow-versie van Bolt Cards), dan toont de kassa die tekst. Andere fouten blijven "Cannot process LNURL withdrawal." | upstream 1.7 verbergt elke fout, dus ook het beschikbare saldo |
| 2 | `views_payments.py` | De echte fout komt in het serverlog | anders is niet te achterhalen waarom een kaart geweigerd werd |
| 3 | `tests/test_cashow.py` | Testen voor wijziging 1 | |
