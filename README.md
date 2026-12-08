# Finlit

Een eenvoudig financieel dashboard om een overzicht te krijgen op je inkomsten, uitgaven, leningen en belegging. Bekijk de [gepubliceerde versie](https://betyre.alwaysdata.net/finlit/) of bezoek de [GitHub-repository](https://github.com/hanscappelle/finlit) voor de broncode en feedback.

![Finlit-demo](<assets/Screenshot 2026-11-17 at 19.34.44.png>)

## Gebruik

### Inkomsten en Uitgaven

Bij inkomsten en uitgaven kun je boven de tabel tags toevoegen aan of verwijderen uit de gefilterde transacties. Scheid meerdere tags met komma's of puntkomma's. Verborgen transacties worden alleen aangepast als ze in de gefilterde tabel zichtbaar zijn.

Transacties kunnen tags hebben die je als extra filter kunt gebruiken. Bij een geselecteerde inkomsten- of uitgavencategorie toont het overzicht tussen de grafieken en de tabel de bedragen per tag voor de gefilterde transacties, zonder verborgen bedragen. 

Klik op een tag in dit overzicht om de tabel daarop te filteren; klik opnieuw om het tagfilter te wissen. Een transactie met meerdere tags staat bij elke tag, maar telt in het tabeltotaal slechts eenmaal mee. 

Met de themaknop in de bovenbalk wissel je tussen licht en donker; die voorkeur wordt lokaal onthouden.

Verborgen bedragen worden standaard niet in de tabel getoond. Schakel **Toon verborgen bedragen** in om ze te bekijken of te herstellen.

In het zoekveld kun je ook een exact bedrag invoeren, bijvoorbeeld `12,50` of `€ 1.234,56`. Verborgen bedragen zijn niet op bedrag doorzoekbaar.

### Investeringen

Bij een investering kun je meerdere waardes met een datum toevoegen, aanpassen en verwijderen. De tabel toont de waarde met de recentste datum en daarnaast een berekende waarde voor vandaag. De berekende waarde is een benadering, aangeduid met een sterretje. Bestaande investeringen zonder waardedatum behouden hun waarde; vul een datum in om een berekening te zien.

De benadering verschijnt als een maandelijkse inleg of een verwacht jaarrendement is ingevuld; bij een spaarrekening geldt de jaarlijkse rente. Een ingevulde nul telt ook mee. Zonder rendement of rente wordt 0% gebruikt. Het rendement groeit dagelijks op basis van een jaar van 365 dagen. Een eventuele maandelijkse inleg telt na elke volledige maand vanaf de waardedatum mee. De tabeltotalen en overige grafieken gebruiken de waarde met de recentste datum, niet de benadering.

### Leningen

Het openstaande bedrag wordt berekend vanaf het initieel geleende bedrag. Elke maand wordt eerst de rente op het saldo berekend (jaarlijkse rente gedeeld door 12, afgerond op centen), waarna de maandbetaling inclusief rente wordt afgetrokken. Zonder opgegeven rente wordt 0% gebruikt. De eerste betaling telt na één maand; bij een kortere maand geldt de laatste dag van die maand. Het saldo daalt niet onder het opgegeven restbedrag of nul. Een toekomstige begindatum geeft voorlopig het initiële bedrag.

Je kunt optioneel een afwijkend totaalbedrag voor de eerste of laatste betaling opgeven. De laatste betaling vereist een einddatum en vervangt de gewone betaling in die kalendermaand, ook als de einddatum niet op de gebruikelijke betaaldag valt. Bij die laatste betaling wordt één maand rente gerekend; daarna stopt de berekening. De eerste en laatste betaling kunnen niet allebei een afwijkend bedrag hebben als ze in dezelfde maand vallen. De sterretjes bij de openstaande bedragen in de tabel geven aan dat het saldo een benadering is: de werkelijke lening kan bijvoorbeeld andere rentedata of afrondingen gebruiken.

Oudere leningen zonder alle benodigde gegevens behouden hun oude saldoberekening en krijgen een melding in de tabel. Bewerk de lening en vul de begindatum, het initiële bedrag en de maandbetaling in om over te schakelen naar de nieuwe berekening. Vul `0` in als er geen maandbetaling is; de rente kan het saldo dan verhogen.

### Doelen en Taken

In **Doelen & taken** kun je doelstellingen, taken en opmerkingen toevoegen, bewerken en verwijderen. Een doelstelling heeft een titel en een optionele langere beschrijving. Een taak kan optioneel aan een doelstelling worden gekoppeld; de voortgang is het percentage afgeronde gekoppelde taken. 

Boven de takentabel kun je filteren op doelstelling of op taken zonder doelstelling. Afgeronde taken staan doorgestreept onderaan de tabel; je kunt ze weer als onafgerond markeren. Doelstellingen en taken kunnen een deadline hebben. 

Opmerkingen kunnen los staan of aan een doelstelling of taak worden gekoppeld. Bij het verwijderen van een doelstelling of taak blijven de gekoppelde items bestaan zonder die koppeling. Deze gegevens worden met het project opgeslagen en maken deel uit van back-ups en projectbestanden; oudere projectbestanden beginnen met een leeg overzicht.

Klik op de titel van een doelstelling om zowel taken als opmerkingen daarop te filteren. De opmerkingen omvatten ook die bij taken van de doelstelling. Klik opnieuw om beide filters te wissen of pas de filters afzonderlijk aan boven de lijsten.

## Lokaal dashboard opzetten

Wil je alles lokaal opzetten dan kun je dit porject uitchecken en met nodeJs opstarten. 

Start het lokale dashboard vanuit deze projectmap:

```sh
npm start
```

Open daarna <http://127.0.0.1:4173>. De lokale server is alleen een previewserver; financiële gegevens worden lokaal in de browser opgeslagen en niet naar een server gestuurd. **Backup maken** downloadt een gedateerde JSON-back-up. Met **Bestand openen** naast die knop kun je een JSON-projectbestand laden. 

## Statische hosting

Publiceer `index.html` en de map `vendor/` op een statische host; er is geen backend of API nodig. Dezelfde bestanden kunnen ook op een subpad worden gehost. 

Gegevens staan in IndexedDB van de browser en zijn alleen beschikbaar in die browser, op dat apparaat en voor die website-origin. Ze worden niet automatisch gedeeld of gesynchroniseerd met andere gebruikers of apparaten. 

Download regelmatig een back-up en bewaar die zelf. Om gegevens mee te nemen naar een andere browser of website, open je daar het JSON-back-upbestand met **Bestand openen**.
