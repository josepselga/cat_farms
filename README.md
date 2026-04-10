# Granges.cat - Mapa d'Explotacions Ramaderes

**Granges.cat** és una plataforma d'anàlisi geoespacial dissenyada per a la visualització, consulta i planificació del sector ramader a Catalunya. L'eina permet analitzar la distribució de les explotacions existents i avaluar la viabilitat de nous projectes segons la normativa d'ubicació vigent.

## 🎯 Objectiu del Projecte
L'aplicació simplifica la interpretació de la normativa ramadera catalana, permetent als usuaris identificar visualment les zones amb alta densitat ramadera i calcular, mitjançant operacions geoespacials en temps real, les àrees lliures d'exclusió per a noves instal·lacions.

## 🚀 Funcionalitats Principals

- **Visor Geogràfic Interactiu**: Mapa dinàmic que mostra la ubicació i dades clau (espècie, estat, grup) de les explotacions ramaderes de Catalunya.
- **Motor de Càlcul de Disponibilitat**: Eina avançada que genera polígons de "zona disponible" basats en les regles d'exclusió legals.
- **Anàlisi Multiespècie**: Configuracions específiques per a porcí, aviram (gallines, galls dindi, etc.), remugants (boví, oví, cabrum), apicultura i cunicultura.
- **Càlcul Automàtic de Distàncies**: Identificació de la distància als veïns més propers, nuclis urbans, habitatges aïllats i infraestructures viàries.

## ⚖️ Normativa i Regles d'Exclusió
L'aplicació aplica automàticament els radis de protecció definits a la **Instrucció nº 1: CONDICIONS D'UBICACIÓ** (v.2025) de la Generalitat de Catalunya, considerant:
- **Bioseguretat**: Distàncies mínimes entre granges per prevenir contagis.
- **Protecció Urbana**: Radis d'exclusió respecte a nuclis de població (fins a 1000m).
- **Benestar i Medi Ambient**: Distàncies a habitatges rurals, escorxadors i xarxes de transport.

## 🛠️ Detalls Tècnics
Tot i que el focus és l'usuari final, l'aplicació està construïda sobre una base sòlida:
- **Motor Geoespacial**: Processament de geometries i *buffers* al client (Turf.js).
- **Cartografia**: Mapes interactius basats en Leaflet amb dades d'OpenStreetMap.
- **Despliegue**: Integració contínua mitjançant GitHub Actions cap a `granges.cat`.

---
*Projecte desenvolupat per a la gestió i anàlisi del territori ramader.*
