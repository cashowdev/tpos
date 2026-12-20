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
