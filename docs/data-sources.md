# Data sources - Dream XI

Player data in `src/data/players.ts` is a hand-curated sample of real players.
No live API is integrated. Every player entry cites a Wikipedia source URL.
No ratings, no performance stats, no photos, no crests.

## Source

| Source                       | What it provides                                 | Licence                                                         | Attribution     |
| ---------------------------- | ------------------------------------------------ | --------------------------------------------------------------- | --------------- |
| Wikipedia (en.wikipedia.org) | Player name, nationality, position, current club | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Yes - see below |

## Wikipedia attribution

This product includes facts from Wikipedia, licensed under the [Creative Commons Attribution-ShareAlike 4.0 International License (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).

Attribution: Player data is sourced from Wikipedia (en.wikipedia.org), available under CC BY-SA 4.0. Individual article URLs are listed under each player's `sourceUrl` field in `src/data/players.ts` and reproduced below.

## Player source URLs

1. Manuel Neuer - https://en.wikipedia.org/wiki/Manuel_Neuer
2. Thibaut Courtois - https://en.wikipedia.org/wiki/Thibaut_Courtois
3. Alisson Becker - https://en.wikipedia.org/wiki/Alisson_Becker
4. Ederson - https://en.wikipedia.org/wiki/Ederson_(footballer,_born_1993)
5. Gianluigi Donnarumma - https://en.wikipedia.org/wiki/Gianluigi_Donnarumma
6. Virgil van Dijk - https://en.wikipedia.org/wiki/Virgil_van_Dijk
7. R\u00fab\u00e9n Dias - https://en.wikipedia.org/wiki/R%C3%Bben_Dias
8. Antonio R\u00fcdiger - https://en.wikipedia.org/wiki/Antonio_R%C3%BCdiger
9. William Saliba - https://en.wikipedia.org/wiki/William_Saliba
10. Josko Gvardiol - https://en.wikipedia.org/wiki/Josko_Gvardiol
11. Cristian Romero - https://en.wikipedia.org/wiki/Cristian_Romero
12. Joshua Kimmich - https://en.wikipedia.org/wiki/Joshua_Kimmich
13. Andrew Robertson - https://en.wikipedia.org/wiki/Andrew_Robertson_(footballer)
14. Levi Colwill - https://en.wikipedia.org/wiki/Levi_Colwill
15. Trent Alexander-Arnold - https://en.wikipedia.org/wiki/Trent_Alexander-Arnold
16. Achraf Hakimi - https://en.wikipedia.org/wiki/Achraf_Hakimi
17. Rodri - https://en.wikipedia.org/wiki/Rodri_(footballer)
18. Declan Rice - https://en.wikipedia.org/wiki/Declan_Rice
19. Aur\u00e9lien Tchouam\u00e9ni - https://en.wikipedia.org/wiki/Aur%C3%A9lien_Tchouam%C3%A9ni
20. Martin Zubimendi - https://en.wikipedia.org/wiki/Martin_Zubimendi
21. Ilkay G\u00fcndo\u011fan - https://en.wikipedia.org/wiki/%C4%B0lkay_G%C3%BCndo%C4%9Fan
22. Ruben Neves - https://en.wikipedia.org/wiki/Ruben_Neves
23. Kevin De Bruyne - https://en.wikipedia.org/wiki/Kevin_De_Bruyne
24. Jude Bellingham - https://en.wikipedia.org/wiki/Jude_Bellingham
25. Federico Valverde - https://en.wikipedia.org/wiki/Federico_Valverde
26. Martin Odegaard - https://en.wikipedia.org/wiki/Martin_%C3%86degaard
27. Bernardo Silva - https://en.wikipedia.org/wiki/Bernardo_Silva
28. Fabian Ruiz - https://en.wikipedia.org/wiki/Fabi%C3%A1n_Ruiz
29. Jamal Musiala - https://en.wikipedia.org/wiki/Jamal_Musiala
30. Phil Foden - https://en.wikipedia.org/wiki/Phil_Foden
31. Dani Olmo - https://en.wikipedia.org/wiki/Dani_Olmo
32. Vin\u00edcius J\u00fanior - https://en.wikipedia.org/wiki/Vin%C3%ADcius_J%C3%BAnior
33. Mohamed Salah - https://en.wikipedia.org/wiki/Mohamed_Salah
34. Lamine Yamal - https://en.wikipedia.org/wiki/Lamine_Yamal
35. Pedro Neto - https://en.wikipedia.org/wiki/Pedro_Neto
36. Kylian Mbapp\u00e9 - https://en.wikipedia.org/wiki/Kylian_Mbapp%C3%A9
37. Bukayo Saka - https://en.wikipedia.org/wiki/Bukayo_Saka
38. Erling Haaland - https://en.wikipedia.org/wiki/Erling_Haaland
39. Harry Kane - https://en.wikipedia.org/wiki/Harry_Kane
40. Robert Lewandowski - https://en.wikipedia.org/wiki/Robert_Lewandowski
41. Mike Maignan - https://en.wikipedia.org/wiki/Mike_Maignan
42. David Raya - https://en.wikipedia.org/wiki/David_Raya
43. Alessandro Bastoni - https://en.wikipedia.org/wiki/Alessandro_Bastoni
44. Theo Hernandez - https://en.wikipedia.org/wiki/Theo_Hernandez
45. Nuno Mendes - https://en.wikipedia.org/wiki/Nuno_Mendes
46. Jules Kounde - https://en.wikipedia.org/wiki/Jules_Kounde
47. Nicolo Barella - https://en.wikipedia.org/wiki/Nicol%C3%B2_Barella
48. Bruno Fernandes - https://en.wikipedia.org/wiki/Bruno_Fernandes_(footballer)
49. Pedri - https://en.wikipedia.org/wiki/Pedri
50. Rafael Leao - https://en.wikipedia.org/wiki/Rafael_Le%C3%A3o
51. Lautaro Martinez - https://en.wikipedia.org/wiki/Lautaro_Mart%C3%ADnez

## What could not be verified

- **Current club:** Club affiliations change with transfers. The clubs listed reflect what was verifiable at the time of writing; some may have changed since.
- **Other playable positions:** Based on reported positional versatility from Wikipedia. Not every player's full range of playable positions is documented.
- **No ratings or stats:** No overall ratings, pace, shooting, defending, or other performance attributes are included. None are sourced or verified.

## Previously researched (not integrated)

Earlier research into live football APIs (OpenFoot, Statyx, KickoffAPI) has been removed per decision: no live API is integrated, and no API research will be pursued. The dataset remains a hand-curated, Wikipedia-sourced sample.
