// The kind of a place that somebody opens, as one word of a fixed list, or nothing (docs/adr/0002, flisk-sh/trends ADR 0007). Only that
// word goes to Analytics, in `data-flisk-topic`: never the name, the address, the point, the town or the country. A kind that says
// something about a person (a doctor, a church, a school, a bar) is not in the list, so it gives nothing.
(function (root) {
  // The words of OpenStreetMap, of the map itself and of the day-out list. Analytics has the same ids in its src/topics.js.
  const KINDS = {
    airport: 'airport,aerodrome,terminal', beach: 'beach,beach resort', cafe: 'cafe,coffee,coffee shop,ice cream,tea', camping: 'camp site,caravan site,campsite,camping',
    charging: 'charging station', cinema: 'cinema', climbing: 'climbing,climbing gym', garden: 'garden,botanical garden', hotel: 'hotel,motel,hostel,guest house,lodging', library: 'library', market: 'market,marketplace',
    mountain: 'peak,mountain,volcano,saddle,mountain range', museum: 'museum,gallery,art gallery,model world', park: 'park,nature reserve,national park,forest,wood', parking: 'parking,bicycle parking', playground: 'playground,indoor playground,trampoline park',
    pool: 'swimming pool,water park', restaurant: 'restaurant,fast food,food court', shop: 'shop,mall,department store,clothes,clothing store,shoes,electronics,furniture,hardware,doityourself,gift,florist,bicycle,stationery,toys,variety store',
    sight: 'attraction,viewpoint,sight,castle,ruins,tower,artwork,fountain,windmill', sports: 'sports centre,stadium,pitch,ice rink,golf course,track,bowling,bowling alley', station: 'station,railway station,train station,railway,bus station,bus stop,tram stop,subway,halt,ferry terminal,bus',
    supermarket: 'supermarket,grocery,convenience,bakery,greengrocer', themepark: 'theme park,safari park', theatre: 'theatre,arts centre,concert hall', town: 'city,town,village', water: 'lake,river,waterfall,water,stream,canal,bay,reservoir', zoo: 'zoo,aquarium,petting farm,recreation farm',
  };
  const TOPIC_OF = new Map(Object.entries(KINDS).flatMap(([topic, list]) => list.split(',').map((k) => [k, topic])));
  /** "museum", or '' for nothing. The whole kind has to fit: "Museum of my friend" is not a kind. */
  const topicOf = (kind) => TOPIC_OF.get(String(kind ?? '').toLowerCase().replace(/_/g, ' ').trim()) || '';
  /** Puts the kind of an opened place on the page. The tracker sends each word once, when the page closes, and never with Do Not Track. */
  const note = (kind, page) => {
    const topic = topicOf(kind), all = (page.getAttribute('data-flisk-topic') || '').split(' ').filter(Boolean);
    if (topic && !all.includes(topic)) page.setAttribute('data-flisk-topic', [...all, topic].join(' '));
  };
  const api = { topicOf, note, TOPICS: Object.keys(KINDS) };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FliskTopics = api;
})(typeof self !== 'undefined' ? self : this);
