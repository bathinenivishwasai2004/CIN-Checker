# Phase 1 — Research and verification

## Scope
Check the structure of Indian CIN and LLPIN identifiers and decode fields that are actually present. This does not verify company existence, registration status or current master data. No external API is called.

## Sources
- [MCA Corporate Data Management metadata, page 1](https://www.mcacdm.nic.in/docs/metadata.pdf#page=1): CIN structure and six components.
- [FIU-IND FINGate 2.0 reporting manual, page 70](https://www.fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70): CIN format and ownership codes. This is a reporting manual, not a definitive exhaustive MCA reference.
- [MCA Find CIN](https://mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html): official lookup and six-digit registration number.
- [MCA Find LLPIN](https://mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html): official lookup separate from structural checking.
- [EazyReach LLP master data explainer](https://eazyreach.app/llp-master-data): secondary reference for LLPIN syntax. See the MCA register below for primary examples.

## CIN structure
Example: L17110MH1973PLC019786.

| Positions (1-based) | Meaning | Format |
|---|---|---|
| 1 | Listing status | L or U |
| 2–6 | Industry code (NIC) | Five digits |
| 7–8 | Registered state code | Two uppercase letters |
| 9–12 | Incorporation year | Four digits |
| 13–15 | Company type | Three uppercase letters |
| 16–21 | Registration number | Six digits |

Pattern: `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`.

L means listed and U means unlisted. State and ownership mappings are maintained in js/constants.js. See evidence and limitations below. Unknown syntactically correct codes produce warnings, not verified-valid registration.

## LLPIN
Example: AAA-1234. Pattern: `^[A-Z]{3}-[0-9]{4}$`. The format has a letter prefix, separator and numeric serial. Do not infer state, incorporation year, industry or listed status from these fields. UI should display these as not encoded or not applicable as appropriate.

## Application validation policy
- Trim surrounding whitespace; convert ASCII lowercase to uppercase; skip empty lines.
- Preserve input order and original line numbers; warn on later duplicate occurrences.
- Reject invalid field lengths, characters and separators.
- Reject year zero and years later than the current calendar year. A historically justified minimum year remains unverified.
- Validate industry code as five digits, not against an exhaustive NIC database.
- Preserve leading zeros in registration and serial numbers.
- Unknown state or type codes generate warnings; they are not assumed to be legitimate.
- Limit raw input to 200,000 characters and nonblank identifiers to 5,000.
- Show all field errors when the expected length permits slicing.
- No conclusion about actual registration may be drawn from a format-valid result.

## Evidence and implementation decisions

### LLPIN and dates
The [MCA 2009 LLP register](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf) starts with AAA-0001. FIU counts seven alphanumeric characters. The checker requires the displayed hyphen as an eighth character. These records support the display convention without proving every historical variation.

The [MCA register through 1980](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf) begins with U74999RJ1857PLC000649. Earlier positive years trigger EARLY_YEAR. This is a review threshold only. Year zero and future years still fail.

### Geography
The following CIN samples establish code occurrence. They do not establish a complete MCA code dictionary or a company's current address. Read characters 7 and 8. PN and TZ are additional codes for Maharashtra and Tamil Nadu. Retain the distinct DD and DN historical labels and the codes OR, CT, UR and TG.

- [MCA through 1980](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf) — U65191AP1888PLC000002 U01132AS1876PLC000003 U63020BR1879PLC000001 U45202CH1904PTC002559 L74899DL1889PLC000004 U22210GJ1880PLC000002 U91990HP1901NPL002186 L43342HR1901PLC030576 U65110JH1883PLC000002 U65993KA1882PLC000771 U22121KL1889PLC000647 L99999MH1863PLC000002 U72100ML1901PLC000082 U74999MP1901PTC000002 U22219OR1900PLC000004 U45202PB1898PTC002729 U22211PN1872PTC000006 L51909PY1919PLC002537 U74999RJ1857PLC000649 L65910TG1900PLC004387 U65991TN1872PLC001381 U01132TR1919PLC001117 U91990TZ1889GAP000136 U17111UP1874PLC000003 L51226UR1918PLC000023 L50403WB1862PLC000114
- [MCA 2001](https://www.mca.gov.in/Ministry/pdf/llpreg_2001.pdf) — U72200CT2001PTC014502 U74130GA2001PTC002932 U55102JK2001PTC002120 U51909MN2001PTC006395
- [Ladakh LH](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2023/09/20230927302296646.pdf), [DD and DN](https://cdnbbsr.s3waas.gov.in/s371e09b16e21f7b6919bbfc43f6a5b2f0/uploads/2026/05/202605052063227801.pdf), [Lakshadweep LD](https://lakshadweep.gov.in/departments-new/lakshadweep-development-corporation-limited/), [Nagaland NL](https://nidc.nagaland.gov.in/contact-us/), [Mizoram MZ](https://www.dot.gov.in/static/uploads/2026/05/92aac61204e3a4403a70eb3286fd047c.pdf), [Arunachal Pradesh AR](https://efiling.nclt.gov.in/nclt/public/order_view.php?path=L0VmaWxlX0RvY3VtZW50L25jbHRkb2MvY2FzZWRvYy8xODA2MTIxMDAwOTcyMDIzLzA0L09yZGVyLUNoYWxsZW5nZS8wNF9vcmRlci1DaGFsbGFuZ2VfMDA0XzE3MTM4NjYyNDQxODA4MTIzODk2NjI3ODYwNGM3NzU1LnBkZg%3D%3D).
- [MCA 2012 register, row 5410](https://www.mca.gov.in/Ministry/pdf/List%20of%20Companies-2012.pdf#page=101) records U63040AN2012PTC000168. [MCA Table 17](https://www.mca.gov.in/bin/dms/getdocument?mds=txTYdsRdDC%252BtNEfohyF1SQ%253D%253D&type=open) confirms AN and SK as geographic abbreviations. A [secondary CIN example](https://www.thecompanycheck.com/company/pandim-online-solutions-private-limited/U74999SK2016PTC013232) supports SK. The table is a statistical reference, so its other abbreviations cannot automatically be used as CIN aliases.

### Ownership
Compare FIU pages 70–71 with the [ASI manual §3.3.3.1](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf#page=25). Both cover PLC, PTC, GOI, SGC, NPL, ULL, ULT, GAP, GAT, FTC and FLC. Association labels retain only the common public/private distinction. FTC follows FIU's private subsidiary description. FIU links FLC to leasing while ASI links it to foreign ownership. Show only the shared public limited classification and warn. [MCA records](https://www.mca.gov.in/Ministry/pdf/STK5ListOfCOSearchable.pdf) also show OPC, explained in [MCA's parliamentary answer](https://www.mca.gov.in/Ministry/pdf/lok_unstarred_ques_3314_18122015.pdf). Historical NIL occurs in U91910DL1909NIL007936. Its meaning remains unresolved, so the unknown-code warning applies.

### Industry lookup
[MCA SPICe+ Part A, Annexure A](https://www.mca.gov.in/bin/dms/getdocument?mds=FM0FxOIIQ65Sz7RFJajRzA%253D%253D&type=open) references NIC 2008. The offline index in js/nic2008.js maps five-digit subclasses to printed pages 26–127 of the [MoSPI catalogue](https://mospi.gov.in/uploads/documents/publicDocuments/1760616645687-nic_2008_17apr09.pdf). Add 10 for the PDF viewer page. Read the [corrigendum](https://www.mospi.gov.in/sites/default/files/NSS75250H/nic_amendment_2008.pdf) alongside corrected entries.

Extraction used five-digit entries at line starts, added 01302, 01309 and 60200, and corrected 20203 to 20303, 65020 to 65200, 88230 to 84230 and 96903–96908 to 96093–96098. The printed 95494 under class 8549 was indexed as 85494 based on the [government survey codebook](https://microdata.gov.in/NADA/index.php/catalog/126/variable/F48/V1650?name=NIC_2008). The resulting 1,304 codes span 88 divisions.

nic2008ReferencePage is a lookup aid. A match cannot establish the edition used when a CIN was issued. An unmatched code such as 17110 returns null and does not invalidate a CIN. The checker keeps the original digits. For exact five-digit matches, js/industries.js provides a concise industry name using the four-digit prefix. The 419 labels are project summaries, not verbatim subclass descriptions. The reference is always identified as NIC 2008. No edition is inferred from incorporation year.
