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
