// Kiswahili translations are a first draft and require human review.
// Structural fields (id, pattern, choices, numbers, steps, operations, target,
// testApples, media src/checksum/width/height/id) are intentionally identical
// to activities.ts.
import type { Activity } from "../types";

export const activitiesSw: readonly Activity[] = [
  {
    id: "discover",
    title: "Njia ya maumbo",
    objective: "Tambua sehemu ya mchoro wa maumbo inayojirudia.",
    instruction: "Sema au chora kila umbo. Lipi linalofuata?",
    pattern: ["Circle", "Triangle", "Circle", "Triangle"],
    choices: ["Square", "Circle", "Triangle"],
    extension:
      "Kwa mlezi, chora duara kubwa na pembetatu kwenye karatasi. Geukieni kuelekeza kwa mpangilio. Mwache mtoto achague umbo la kuelekeza lifuatalo.",
    hints: [
      "Hebu tuelekeze kila umbo pamoja. Duara... pembetatu... duara... pembetatu...",
      "Sasa tuyaambie tena, taratibu, na tusikilize sehemu inayoanza upya.",
      "Angalia: umbo la kwanza, la pili, kisha linaanza upya. Umbo lipi linaanza jozi inayofuata?",
    ],
    narrative: {
      mission: "Saidia mchoro mdogo kukua.",
      goal: "Tambua umbo linaloanzisha mchoro tena.",
      context: "Maumbo kwenye njia hujirudia kwa mpangilio ule ule, kama hatua kwenye mchanga.",
    },
    talkAbout: "Zungumza kuhusu: tafuteni vitu vitatu chumbani vinavyojirudia kwa mchoro.",
    caregiverNote: {
      watchFor: [
        "Kuchagua Square: kuona maumbo manne kama orodha iliyokamilika, si jozi inayojirudia.",
        "Kuchagua Triangle: kuchagua umbo la pili la jozi badala ya la kwanza.",
      ],
      tryThis:
        "Choroni maumbo mawili ya kwanza pamoja, kisha mawili yajayo, na mumuulize umbo lipi linaanza kila jozi.",
    },
    media: {
      id: "discover-poster",
      kind: "poster",
      posterSrc: "/images/caregiver-kids.jpg",
      posterAlt: "Mlezi na mtoto mdogo wanashiriki kompyuta na kutabasamu pamoja.",
      transcript:
        "Mlezi na mtoto mdogo wanakaa pamoja na kompyuta. Kwa watoto walio chini ya miaka mitatu, mlezi anaongoza mchezo wa kuelekeza na kuchora, mbali na kioo.",
      license: "Picha ya kawaida ya bure kutumia",
      checksumSha256: "2586a041fa61761561bdd5f9596e2a0b7e05f5e52a516ef60cc1c728eb7a50aa",
      width: 1124,
      height: 750,
    },
  },
  {
    id: "explore",
    title: "Hatua za nambari",
    objective: "Tafuta kiruka kati ya nambari na utumie kutabiri inayofuata.",
    instruction: "Angalia kila jozi ya nambari jirani. Chagua nambari inayofuata na kanuni inayokupeleka huko.",
    numbers: [2, 4, 6, 8],
    choices: [9, 10, 12],
    steps: [1, 2, 4],
    extension:
      "Tengenezeni jozi za nyayo kwenye karatasi. Hesabuni nyayo baada ya kila jozi mpya. Jumla inayofuata itakuwa ipi?",
    hints: [
      "Eelekeza kila nambari unapoishisema: mbili, nne, sita, nane.",
      "Hesabu kiruka kati ya nambari jirani. Kutoka mbili hadi nne, ulichukua hatua ngapi?",
      "Anza na mbili. Ruka mbili hadi nne. Ruka mbili hadi sita. Ruka mbili hadi nane. Sasa chukua hatua moja zaidi ya mbili.",
    ],
    narrative: {
      mission: "Fuata njia ya nambari.",
      goal: "Tafuta kiruka cha kila nambari, kisha tabiri inayofuata.",
      context: "Njia za nambari huficha hatua thabiti, kama chura anayeruka umbali ule ule kila mara.",
    },
    caregiverNote: {
      watchFor: [
        "Kuchanganya kiruka kati ya nambari na kuhesabu nambari zenyewe.",
      ],
      tryThis: "Eelekeza jozi ya nambari jirani na uhesabu hatua kutoka moja hadi nyingine.",
    },
  },
  {
    id: "build",
    title: "Mashine ya nambari",
    objective: "Mpe mashine maelekezo mawili yale yale kwa mpangilio tofauti.",
    instruction: "Chagua maelekezo yanayoendeshwa kwanza. Washa mashine na uone kama unafikia lengwa.",
    start: 2,
    target: 10,
    operations: [{ kind: "add", amount: 3 }, { kind: "multiply", amount: 2 }],
    extension:
      "Andikeni kila maelekezo kwenye karatasi ndogo. Chagueni nambari mpya ya kuanzia, geukeni karatasi na mumhesabu matokeo yote mawili.",
    hints: [
      "Jaribu maelekezo ya kwanza kwenye nambari ya kuanzia, andika unachopata, kisha kipe maelekezo ya pili.",
      "Mashine hutumia matokeo ya hatua ya kwanza kama pembejeo ya hatua ya pili. Mpangilio hubadilisha matokeo.",
      "Anza na 2. Ukiongeza 3 kwanza, unapata 5. Sasa tumia maelekezo mengine kwa 5 hiyo na uone kama unafikia lengwa.",
    ],
    narrative: {
      mission: "Panga mashine ya nambari.",
      goal: "Chagua mpangilio wa maelekezo unaofikia lengwa.",
      context: "Mashine husoma maelekezo mawili kwa mpangilio, na ya pili hutumia matokeo ya ya kwanza.",
    },
    caregiverNote: {
      watchFor: [
        "Kuamini kuwa mpangilio wa maelekezo mawili haubadilishi matokeo.",
      ],
      tryThis: "Geukeni karatasi mbili za maelekezo na mulinganishe matokeo.",
    },
  },
  {
    id: "create",
    title: "Kipangaji cha maapulo",
    objective: "Chagua mifano mbalimbali ili kanuni ya kupanga itambue aina nyingi za maapulo.",
    instruction:
      "Kipangaji hulinganisha apulo ikiwa rangi yake ipo katika kikapu chako cha mifano. Chagua mifano ya kufunika maapulo yote matatu ya kujaribu.",
    examples: [
      { label: "Apulo kubwa jekundu", colour: "red" },
      { label: "Apulo dogo jekundu", colour: "red" },
      { label: "Apulo la kijani", colour: "green" },
      { label: "Apulo la njano", colour: "yellow" },
    ],
    testApples: ["red", "green", "yellow"],
    extension:
      "Chorani maapulo tofauti na pea ya kijani. Kanuni inayochunguza rangi tu itaikubali pea pia? Fikiri kuhusu kipengele kingine kinachoweza kusaidia.",
    hints: [
      "Fikiri kipangaji kinachunguza nini kweli: ni ukubwa wa apulo, alama yake, au rangi yake?",
      "Kanuni inaweza kuchunguza tu kile mifano yako inaonyesha. Fikiri kuhusu ufunikaji: rangi zipi za jaribio kikapu chako kinawakilisha sasa?",
      "Tuseme kikapu chako kina apulo moja jekundu. Hiyo inafunika nyekundu. Rangi zipi za jaribio hazina mfano, na utaongeza nini kuzifunika?",
    ],
    narrative: {
      mission: "Funza kanuni rahisi ya kupanga.",
      goal: "Chagua mifano inayowezesha kanuni kutambua kila apulo la jaribio.",
      context: "Kanuni hujifunza tu kutoka kwa mifano unayoitoa, hivyo mifano unayochagua huamua inachoweza kutambua.",
    },
    caregiverNote: {
      watchFor: [
        "Kuamini kuwa mifano zaidi hufanya kanuni kuwa bora kila wakati, hata marudio ya rangi moja.",
      ],
      tryThis: "Muulize ni rangi zipi za jaribio ambazo kikapu hakina mfano wowote.",
    },
  },
];
