const cityImageMap = {
  'mumbai': 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
  'delhi': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
  'kolkata': 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80',
  'chennai': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
  'bengaluru': 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80',
  'bangalore': 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80',
  'hyderabad': 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80',
  'jaipur': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
  'agra': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
  'udaipur': 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
  'visakhapatnam': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  'varanasi': 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80',
  'goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
  'amritsar': 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80',
  'shimla': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
  'kochi': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
  'leh ladakh': 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
  'mysuru': 'https://images.unsplash.com/photo-1659126574791-13313aa424bd?auto=format&fit=crop&w=1200&q=80',
  'hampi': 'https://images.unsplash.com/photo-1781079982555-cadba0a3d71a?auto=format&fit=crop&w=1200&q=80',
  'rishikesh': 'https://images.unsplash.com/photo-1793765321137-975858f3daed?auto=format&fit=crop&w=1200&q=80',
  'jaisalmer': 'https://images.unsplash.com/photo-1713682995521-22ec819b50ac?auto=format&fit=crop&w=1200&q=80',
  'munnar': 'https://images.unsplash.com/photo-1650612157176-b9e3b50c24b6?auto=format&fit=crop&w=1200&q=80',
  'alleppey': 'https://images.unsplash.com/photo-1528034342377-c406327f14b7?auto=format&fit=crop&w=1200&q=80',
  'manali': 'https://images.unsplash.com/photo-1652543393130-e30a1aad2959?auto=format&fit=crop&w=1200&q=80',
  'darjeeling': 'https://images.unsplash.com/photo-1671711847762-b8308b444a42?auto=format&fit=crop&w=1200&q=80',
  'shillong': 'https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=1200&q=80',
  'puducherry': 'https://images.unsplash.com/photo-1662572594228-3aca8503b782?auto=format&fit=crop&w=1200&q=80',
  'madurai': 'https://images.unsplash.com/photo-1544588440-fc7551331160?auto=format&fit=crop&w=1200&q=80',
  'paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
  'tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
  'rome': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80',
  'london': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
  'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'
};

const attractionImageMap = {
  'gateway of india': 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
  'marine drive': 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
  'red fort': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
  'qutub minar': 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
  'taj mahal': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
  'hawa mahal': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
  'amber palace': 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80',
  'city palace udaipur': 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
  'golden temple': 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80',
  'victoria memorial': 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80',
  'dashashwamedh ghat': 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80',
  'marina beach': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
  'baga beach': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
  'araku valley': 'https://images.unsplash.com/photo-1627916607164-7b20241db935?auto=format&fit=crop&w=1200&q=80',
  'charminar': 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80',
  'lalbagh botanical garden': 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80',
  'eiffel tower': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
  'louvre museum': 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
  'mount fuji': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
  'senso-ji temple': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
  'colosseum': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80',
  'big ben & parliament': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
  'burj khalifa': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
  'the ridge & mall road': 'https://images.unsplash.com/photo-1610178009236-02461f18b272?auto=format&fit=crop&w=1200&q=80',
  'christ church shimla': 'https://images.unsplash.com/photo-1711094254216-a42dc1b0c405?auto=format&fit=crop&w=1200&q=80',
  'fort kochi & backwaters': 'https://images.unsplash.com/photo-1652341483167-b3888279045e?auto=format&fit=crop&w=1200&q=80',
  'pangong tso lake': 'https://images.unsplash.com/photo-1652204597589-962156b9483d?auto=format&fit=crop&w=1200&q=80',
  'shanti stupa & leh valley': 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
  'mysore palace': 'https://images.unsplash.com/photo-1659126574791-13313aa424bd?auto=format&fit=crop&w=1200&q=80',
  'virupaksha temple & ruins': 'https://images.unsplash.com/photo-1781079982555-cadba0a3d71a?auto=format&fit=crop&w=1200&q=80',
  'lakshman jhula & ganga valley': 'https://images.unsplash.com/photo-1793765321137-975858f3daed?auto=format&fit=crop&w=1200&q=80',
  'triveni ghat riverside': 'https://images.unsplash.com/photo-1606667544139-81e47935d769?auto=format&fit=crop&w=1200&q=80',
  'jaisalmer golden fort': 'https://images.unsplash.com/photo-1713682995521-22ec819b50ac?auto=format&fit=crop&w=1200&q=80',
  'munnar tea gardens': 'https://images.unsplash.com/photo-1650612157176-b9e3b50c24b6?auto=format&fit=crop&w=1200&q=80',
  'yellappetty misty hills': 'https://images.unsplash.com/photo-1644132394073-e9bcd572aaac?auto=format&fit=crop&w=1200&q=80',
  'alleppey backwaters': 'https://images.unsplash.com/photo-1528034342377-c406327f14b7?auto=format&fit=crop&w=1200&q=80',
  'beas riverside & old manali': 'https://images.unsplash.com/photo-1652543393130-e30a1aad2959?auto=format&fit=crop&w=1200&q=80',
  'solang valley snow peaks': 'https://images.unsplash.com/photo-1679407985739-b6df6dcf2e44?auto=format&fit=crop&w=1200&q=80',
  'darjeeling himalayan toy train': 'https://images.unsplash.com/photo-1671711847762-b8308b444a42?auto=format&fit=crop&w=1200&q=80',
  'laitlum canyons': 'https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=1200&q=80',
  'white town french quarter': 'https://images.unsplash.com/photo-1662572594228-3aca8503b782?auto=format&fit=crop&w=1200&q=80',
  'promenade & rock beach': 'https://images.unsplash.com/photo-1724915781610-a07a906a8602?auto=format&fit=crop&w=1200&q=80',
  'meenakshi amman temple': 'https://images.unsplash.com/photo-1544588440-fc7551331160?auto=format&fit=crop&w=1200&q=80'
};

export const cityImage = (cityName = '') => {
  const key = cityName.toLowerCase().trim();
  if (cityImageMap[key]) return cityImageMap[key];
  return 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80';
};

export const attractionImage = (attractionName = '') => {
  const key = attractionName.toLowerCase().trim();
  if (attractionImageMap[key]) return attractionImageMap[key];
  return 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80';
};

export const pseudoRating = (seed = '') => {
  const total = [...seed].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (4.2 + (total % 8) / 10).toFixed(1);
};

export const countries = [
  'All',
  'India',
  'France',
  'Japan',
  'Italy',
  'United Kingdom',
  'United Arab Emirates'
];

export const categories = ['All', 'Nature', 'Historical', 'Spiritual', 'Landmark', 'Art'];
