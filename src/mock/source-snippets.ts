import type { SourceId } from '@/types/smart-form'

/**
 * Letterlijke citaten per `${SourceId}#${ref}`. Wordt gebruikt door de
 * SourceSlideOver wanneer een gebruiker op een POriginChip klikt.
 *
 * In de demoflow hebben we een handvol snippets; nieuwe pages kunnen
 * eenvoudig sleutels toevoegen.
 */
export const sourceSnippets: Record<string, string> = {
  'handboek-abc-2025#§2.1':
    'De arbeidsovereenkomst kan worden aangegaan voor onbepaalde tijd ' +
    '(vast dienstverband) of voor bepaalde tijd (tijdelijk ' +
    'dienstverband). Werkweek volgens 5-daagse werkweek, met ' +
    'wisselende inzet alleen na schriftelijke toestemming.',

  'handboek-abc-2025#§2.2':
    'Deeltijd-arbeidsovereenkomsten zijn toegestaan in alle functies. ' +
    'Bij een deeltijdfactor < 1,0 worden CAO-rechten naar rato ' +
    'berekend, tenzij elders anders bepaald.',

  'cao-mt-2026#art. 4':
    'De normale arbeidsduur bedraagt gemiddeld 38 uur per week, te ' +
    'weten 1.976 uur per kalenderjaar bij een fulltime dienstverband.',

  'cao-mt-2026#art. 31':
    'Toekenning van een periodieke verhoging vindt plaats op de ' +
    'eerste dag van de maand januari, tenzij de werkgever een ander ' +
    'tijdstip aanwijst. Periodieke verhogingen volgen de tredestructuur ' +
    'in de toepasselijke salaristabel.',

  'cao-mt-2026#art. 32':
    'De CAO-partijen stellen jaarlijks een initiële loonsverhoging ' +
    'vast. Voor de looptijd 2026-2027 bedraagt deze 3,2% structureel ' +
    'per 1 juli 2026 en 2,5% structureel per 1 januari 2027.',

  'handboek-abc-2025#§3.1':
    'ABC Metaal hanteert twee betalingsperioden: medewerkers in ' +
    'kantoorfuncties ontvangen een maandloon (uitbetaling 25e van ' +
    'de maand), monteurs en uitvoerend personeel ontvangen een ' +
    '4-wekenloon (uitbetaling vrijdag in week 4 van iedere periode).',

  'handboek-abc-2025#§3.4':
    'Naast de jaarlijkse periodiek kent ABC een prestatie-' +
    'gerelateerde verhoging op basis van het jaarlijks ' +
    'beoordelingsgesprek. De maximale verhoging bedraagt 1 trede ' +
    'per kalenderjaar.',

  'cao-mt-2026#art. 21a':
    'Voor de tijd dat een werknemer wordt ingezet op consignatie- ' +
    '/ stand-by-dienst geldt een vergoeding overeenkomstig bijlage 6 ' +
    'van deze CAO. Bij feitelijke uitruk geldt aanvullend de ' +
    'overwerkvergoeding conform art. 42.',

  'cao-mt-2026#art. 35':
    'Aan werknemers die zijn aangewezen als bedrijfshulpverlener ' +
    'wordt een toeslag toegekend ter hoogte van 3% van het bruto ' +
    'maandsalaris, mits zij in het bezit zijn van een geldig ' +
    'BHV-certificaat.',

  'cao-mt-2026#art. 42':
    'Voor overuren geldt: 125% voor de eerste 2 uur op werkdagen, ' +
    '150% daarboven en op zaterdag, 200% op zon- en feestdagen. ' +
    'Onder overuren wordt verstaan arbeid verricht buiten het ' +
    'overeengekomen rooster.',

  'cao-mt-2026#art. 43':
    'Voor werk in onregelmatige diensten en op feestdagen geldt een ' +
    'toeslag op het functieloon. De hoogte van de toeslag is ' +
    'afhankelijk van het tijdvak en bedraagt maximaal 50% bij arbeid ' +
    'op zon- en feestdagen.',

  'cao-mt-2026#art. 45':
    'Werknemers in 2-, 3-, 4- of 5-ploegendienst ontvangen een ' +
    'toeslag conform de in bijlage 4 opgenomen ploegentabel. De ' +
    'toeslag wordt berekend over het functieloon en uitbetaald in ' +
    'de loonperiode waarin de uren zijn gemaakt.',

  'handboek-abc-2025#§2.4.3':
    'De werknemer ontvangt een vakantietoeslag van 8% over het in het ' +
    'voorafgaande kalenderjaar verdiende bruto jaarsalaris.',

  'cao-mt-2026#titel':
    'Collectieve Arbeidsovereenkomst voor het ' +
    'Metaalbewerkingsbedrijf (Metaal & Techniek), looptijd ' +
    '1 januari 2026 t/m 31 december 2027. AWVN/FME, FNV Metaal, ' +
    'CNV Vakmensen.',

  'cao-mt-2026#art. 33a':
    'De werkgever betaalt een eindejaarsuitkering van 6% over het in ' +
    'het kalenderjaar verdiende bruto jaarsalaris, voor zover de ' +
    'werknemer op 31 december van dat jaar nog in dienst is.',

  'pmt-reglement-2026#art. 12':
    'Pensioenpremie bedraagt in 2026 27,7% van de pensioengrondslag. ' +
    'De werkgever neemt 21,3% voor zijn rekening, de werknemer 6,4%.',

  // De pensioengrondslag-definitie is verplaatst van art. 7 naar art. 5
  // omdat art. 7 in het reglement het maximum pensioengevend loon
  // beschrijft. p6 (Grondslagen) verwijst nu naar art. 5; p13
  // (Pensioen) verwijst voor het maximum naar art. 7.
  'pmt-reglement-2026#art. 5':
    'De pensioengrondslag wordt vastgesteld als het bruto jaarloon ' +
    'inclusief vakantiegeld en structurele toeslagen, verminderd met ' +
    'de franchise. Incidentele beloningen, zoals overwerkvergoeding ' +
    'en eenmalige uitkeringen, blijven buiten beschouwing.',

  'pmt-reglement-2026#art. 7':
    'Het maximum pensioengevend loon bedraagt in 2026 € 137.800. ' +
    'Salarisdelen boven dit maximum tellen niet mee voor de ' +
    'pensioenopbouw bij PMT. Boven dit bedrag kan de werkgever ' +
    'aanvullend een nettopensioen-regeling aanbieden.',

  'pmt-reglement-2026#art. 8':
    'De franchise — het deel van het loon waarover géén pensioen ' +
    'wordt opgebouwd in verband met de AOW-uitkering — bedraagt ' +
    'in 2026 € 17.545 per kalenderjaar. De franchise wordt jaarlijks ' +
    'door PMT geïndexeerd.',

  'pmt-reglement-2026#art. 11':
    'De totale pensioenpremie van 28,7% wordt verdeeld in een ' +
    'werkgeversdeel van 21,55% en een werknemersdeel van 7,15% over ' +
    'de pensioengrondslag. De werkgever houdt het werknemersdeel ' +
    'maandelijks in op het bruto loon.',

  'cao-mt-2026#art. 28':
    'De vakantietoeslag bedraagt 8% en wordt berekend over het bruto ' +
    'salaris inclusief structurele ploegen- en onregelmatigheids-' +
    'toeslagen. Incidentele toeslagen tellen niet mee in de ' +
    'vakantiegeldgrondslag.',

  'cao-mt-2026#art. 59':
    'De vakantietoeslag bedraagt 8% van het in het voorafgaande ' +
    'kalenderjaar verdiende bruto jaarsalaris en wordt jaarlijks in ' +
    'de maand mei uitbetaald. Werkgever en werknemer kunnen schriftelijk ' +
    'overeenkomen de toeslag maandelijks of bij uitdiensttreding uit ' +
    'te keren, mits het cumulatieve bedrag gelijk blijft.',

  'handboek-abc-2025#§2.4.1':
    'ABC Metaal keert de vakantietoeslag uit in mei van ieder jaar, ' +
    'gelijktijdig met het reguliere maandsalaris. De toeslag bedraagt ' +
    '8,33% van het bruto jaarsalaris.',

  'cao-mt-2026#art. 50':
    'Bij arbeidsongeschiktheid heeft de werknemer recht op ' +
    'doorbetaling van 100% van het loon gedurende de eerste 52 weken ' +
    'en 70% in het tweede ziektejaar. De grondslag omvat het bruto ' +
    'salaris inclusief vakantiegeld en alle structurele toeslagen.',

  'mobiel-abc-2025#§3.2':
    'Werknemers in functiegroepen 6 t/m 10 hebben recht op een ' +
    'leaseauto van categorie B. Werknemers buiten deze categorie ' +
    'krijgen een reiskostenvergoeding van € 0,23 per kilometer.',

  'mobiel-abc-2025#§1.b':
    'Voor monteurs, projectleiders en leidinggevenden geldt een ' +
    'BYOD-regeling: de werknemer gebruikt een eigen mobiele telefoon ' +
    'voor zakelijke doeleinden en ontvangt hiervoor een onbelaste ' +
    'vergoeding van € 25 per maand.',

  'cao-mt-2026#art. 46':
    'Bij dienstreizen worden de werkelijk gereden zakelijke ' +
    'kilometers vergoed à € 0,23 per kilometer voor eigen vervoer. ' +
    'Voor woon-werk-verkeer naar wisselende projectlocaties wordt ' +
    'de standplaats als startpunt aangehouden.',

  'handboek-abc-2025#§2.4.5':
    'Buitendienstmedewerkers ontvangen een reistijdvergoeding van ' +
    '100% van de werkelijk gereisde tijd, met uitzondering van de ' +
    'eerste 60 minuten per dag. De vergoeding wordt uitbetaald als ' +
    'reguliere arbeidstijd.',

  'handboek-abc-2025#§2.4.6':
    'ABC Metaal vergoedt 50% van de maandelijkse premie van het door ' +
    'CZ aangeboden aanvullende zorgpakket. De vergoeding wordt ' +
    'maandelijks uitbetaald via het loonstrookje.',

  'handboek-abc-2025#§2.4.7':
    'Werknemers die structureel ten minste 1 dag per week thuiswerken ' +
    'ontvangen een netto thuiswerkvergoeding conform de fiscale ' +
    'norm van € 2,40 per thuisgewerkte dag, met een maximum van ' +
    '1 dag per week voor fulltime medewerkers.',

  'cao-mt-2026#art. 67':
    'Bij arbeidsongeschiktheid heeft de werknemer recht op een ' +
    'doorbetaling van minimaal 70% van het loon gedurende de eerste ' +
    '52 weken. In het tweede ziektejaar bedraagt de doorbetaling ' +
    'eveneens minimaal 70%. De CAO kent één wachtdag per kalenderjaar, ' +
    'die wordt toegepast vanaf de derde ziekmelding binnen een ' +
    'periode van twaalf maanden.',

  'cao-mt-2026#art. 67a':
    'Werkgever en werknemer volgen de re-integratiebepalingen zoals ' +
    'vastgelegd in de Wet verbetering poortwachter. Binnen acht weken ' +
    'na de ziekmelding wordt een plan van aanpak opgesteld; jaarlijks ' +
    'volgt een eerstejaarsevaluatie en bij langdurige uitval een ' +
    'tweede spoor-traject conform UWV-richtlijnen.',

  'handboek-abc-2025#§3.3':
    'ABC Metaal vult het wettelijk minimum aan: in het eerste ' +
    'ziektejaar wordt 100% van het loon doorbetaald, in het tweede ' +
    'ziektejaar 70%. Na 104 weken volgt overdracht aan UWV conform ' +
    'WIA-regelgeving.',

  'handboek-abc-2025#§2.2.1':
    'Werknemers hebben recht op 25 vakantiedagen per kalenderjaar bij ' +
    'een fulltime dienstverband. Bij een deeltijdfactor < 1,0 worden ' +
    'de dagen naar rato berekend. Daarnaast kent ABC Metaal een ' +
    'collectieve sluitingsperiode tussen Kerst en Nieuwjaar; deze ' +
    'dagen worden afgeboekt van het reguliere vakantietegoed.',

  'cao-mt-2026#art. 51':
    'Werknemers ontvangen extra vakantiedagen op basis van leeftijd: ' +
    '1 dag per jaar vanaf 50 jaar, 2 dagen vanaf 55 jaar, en 3 dagen ' +
    'vanaf 60 jaar. De extra dagen vervallen niet in een opvolgend ' +
    'kalenderjaar en kunnen worden ingezet als arbeidsduurverkorting.',

  'cao-mt-2026#art. 58':
    'Wettelijke vakantiedagen vervallen 6 maanden na het kalenderjaar ' +
    'waarin ze zijn opgebouwd, tenzij de werknemer redelijkerwijs niet ' +
    'in staat is geweest deze op te nemen. Bovenwettelijke dagen ' +
    'verjaren na 5 jaar.',

  'cao-mt-2026#art. 18a':
    'Naast vakantiedagen bouwt de werknemer 96 ADV-uren per ' +
    'kalenderjaar op bij een fulltime dienstverband. ADV-uren kunnen ' +
    'worden ingezet als verlof of, in overleg met werkgever, worden ' +
    'uitbetaald.',

  'handboek-abc-2025#§2.2.2':
    'ADV-uren worden door ABC Metaal in beginsel in tijd opgenomen via ' +
    'het verlofsysteem. Op verzoek van de werknemer kunnen ze in geld ' +
    'worden uitbetaald, mits dit minimaal 4 weken vooraf wordt ' +
    'aangevraagd bij de leidinggevende.',

  'handboek-abc-2025#§2.2.4':
    'Erkende feestdagen waarop niet wordt gewerkt en die volledig ' +
    'worden doorbetaald: Nieuwjaarsdag, Tweede Paasdag, Koningsdag, ' +
    'Bevrijdingsdag (lustrum: 1× per 5 jaar), Hemelvaartsdag, Tweede ' +
    'Pinksterdag, Eerste en Tweede Kerstdag.',

  'handboek-abc-2025#§2.2.5':
    'Bij bijzondere gebeurtenissen geldt buitengewoon verlof met ' +
    'volledige doorbetaling: huwelijk werknemer 2 dagen, eigen ' +
    'jubileum 1 dag, palliatief verlof in overleg, overlijden of ' +
    'begrafenis van naasten 1 t/m 4 dagen afhankelijk van relatie, ' +
    'rouwverlof in overleg vanaf de dag van overlijden, ' +
    'calamiteitenverlof zo kort mogelijk maar niet langer dan ' +
    'noodzakelijk, kortdurend zorgverlof aanvullend op WAZO-rechten.',

  'handboek-abc-2025#§2.2.9 + §2.4.10':
    'Bij een 12,5-jarig dienstverband ontvangt de werknemer een ' +
    'jubileumuitkering van 50% van het bruto maandsalaris en één ' +
    'extra verlofdag. Bij een 25-, 40- of 50-jarig dienstverband ' +
    'wordt de uitkering opgehoogd tot 100% van het bruto ' +
    'maandsalaris, eveneens met één extra verlofdag. De uitkering ' +
    'wordt bruto uitbetaald in de kalendermaand waarin het jubileum ' +
    'valt; pro-rata-toepassing geldt voor parttimers naar rato van ' +
    'het overeengekomen dienstverband.',

  'handboek-abc-2025#§4.4':
    'ABC Metaal stimuleert duurzame inzetbaarheid. Studiekosten voor ' +
    'opleidingen die bijdragen aan de huidige of een toekomstige ' +
    'functie binnen ABC worden vergoed, na schriftelijke ' +
    'goedkeuring van de leidinggevende. Initiatief kan zowel van ' +
    'werkgever als werknemer komen. De terugbetalingsregeling bij ' +
    'vroegtijdig vertrek staat in §4.4.3.',

  'cao-mt-2026#art. 72a':
    'De werkgever is verplicht zorg te dragen voor scholing die ' +
    'noodzakelijk is voor de uitoefening van de functie en voor het ' +
    'voortzetten van de arbeidsovereenkomst indien de functie komt ' +
    'te vervallen of de werknemer niet langer in staat is deze te ' +
    'vervullen. Tijd besteed aan deze verplichte scholing geldt als ' +
    'arbeidstijd; kosten zijn voor rekening van de werkgever.',

  'handboek-abc-2025#§2.4.11':
    'Aanvullende verzekeringen via collectief contract: WGA-Hiaat ' +
    '(70% van laatstverdiend loon, premie 50/50 verdeeld), WIA- ' +
    'Excedent voor salarissen boven het maximum SV-loon, een ' +
    'vrijwillige Anw-Hiaat (premie volledig werknemer) en een ' +
    'collectieve ongevallenverzekering (24-uurs dekking, premie ' +
    'voor rekening werkgever).',

  'cao-mt-2026#art. 70':
    'Bij overlijden van de werknemer ontvangt de nabestaande een ' +
    'eenmalige uitkering ter hoogte van drie maandsalarissen, te ' +
    'vermeerderen met vakantietoeslag en vaste toeslagen, te betalen ' +
    'binnen één maand na overlijden.',

  'cao-mt-2026#art. 74a':
    'Het Generatiepact 80-90-100 stelt werknemers vanaf 60 jaar in ' +
    'staat 80% te werken tegen 90% loon en 100% pensioenopbouw. ' +
    'Deelname is vrijwillig en gebeurt op verzoek van de werknemer; ' +
    'voor goedkeuring is bedrijfsoverleg vereist.',

  'cao-mt-2026#art. 74b':
    'De Regeling Vervroegd Uittreden (RVU) biedt werknemers de ' +
    'mogelijkheid maximaal 36 maanden vóór de AOW-leeftijd uit te ' +
    'treden tegen een uitkering van € 2.273 bruto per maand (2026). ' +
    'De werkgever draagt deze uitkering, vermeerderd met de RVU-' +
    'eindheffing, gedurende de looptijd.',

  'sugb-v11-upload#§1.1':
    'Geldend per 1 januari 2024. Vakantietoeslag 8%, ' +
    'eindejaarsuitkering nog te bepalen, pensioenregeling PMT.',

  'kvk-extract#bedrijf':
    'Statutaire naam: ABC Metaal B.V. — KvK-nummer: 12345678 — ' +
    'SBI-code: 25.62 (Metaalbewerking) — Vestigingsadres: ' +
    'Industrieweg 12, 5612 AB Eindhoven. ' +
    'Datum uittreksel: 1 augustus 2026.',
}

export function getSnippet(sourceId: SourceId, ref: string): string | undefined {
  return sourceSnippets[`${sourceId}#${ref}`]
}
