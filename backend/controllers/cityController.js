const City = require('../models/City');

const mockCities = [
  { _id: 'mock-city-1', cityName: 'Mumbai', country: 'India', description: 'The financial capital of India, famous for Marine Drive, Gateway of India, and Bollywood.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-2', cityName: 'Delhi', country: 'India', description: 'The historic capital city, featuring ancient Mughal monuments, vibrant markets, and rich culture.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-3', cityName: 'Kolkata', country: 'India', description: 'The City of Joy, renowned for its British colonial architecture, cultural heritage, and literature.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-4', cityName: 'Chennai', country: 'India', description: 'The Gateway to South India, known for Marina Beach, classical Carnatic music, and Dravidian temples.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-5', cityName: 'Bengaluru', country: 'India', description: 'The Silicon Valley of India, famed for pleasant weather, green gardens, and tech innovation.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-6', cityName: 'Hyderabad', country: 'India', description: 'The City of Pearls, known for the historic Charminar, royal Biryani, and bustling tech hubs.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-7', cityName: 'Jaipur', country: 'India', description: 'The Pink City of Rajasthan, home to majestic forts, Hawa Mahal, and royal palaces.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-8', cityName: 'Agra', country: 'India', description: 'Home to the iconic Taj Mahal, Agra Fort, and timeless Mughal craftsmanship.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-9', cityName: 'Udaipur', country: 'India', description: 'The City of Lakes, celebrated for romantic palaces, Lake Pichola, and Rajput heritage.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-10', cityName: 'Visakhapatnam', country: 'India', description: 'The Jewel of the East Coast, featuring scenic beaches, Araku hills, and submarine museum.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-11', cityName: 'Varanasi', country: 'India', description: 'The spiritual heart of India, famous for ancient Ghats on the sacred river Ganges.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-12', cityName: 'Goa', country: 'India', description: 'Tropical paradise known for sun-kissed beaches, Portuguese heritage, and vibrant nightlife.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-13', cityName: 'Amritsar', country: 'India', description: 'Spiritual city hosting the sacred Golden Temple and rich Punjabi hospitality.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-14', cityName: 'Shimla', country: 'India', description: 'Picturesque Himalayan hill station surrounded by pine forests and snowy peaks.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-15', cityName: 'Kochi', country: 'India', description: 'Port city of Kerala famed for Chinese fishing nets, spices, and historic Fort Kochi.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-21', cityName: 'Leh Ladakh', country: 'India', description: 'High-altitude Himalayan wonderland famous for Pangong Lake, mountain passes, and Buddhist monasteries.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-22', cityName: 'Mysuru', country: 'India', description: 'The Cultural Capital of Karnataka, renowned for the illuminated Mysore Palace, silk, and sandalwood.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1659126574791-13313aa424bd?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-23', cityName: 'Hampi', country: 'India', description: 'UNESCO World Heritage boulder-strewn landscape featuring the grand ruins of the Vijayanagara Empire.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1781079982555-cadba0a3d71a?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-24', cityName: 'Rishikesh', country: 'India', description: 'The Yoga Capital of the World nestled in the Himalayan foothills along the emerald Ganga river.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1793765321137-975858f3daed?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-25', cityName: 'Jaisalmer', country: 'India', description: 'The Golden City of Rajasthan, rising from the Thar Desert with honey-colored sandstone forts and dunes.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1713682995521-22ec819b50ac?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-26', cityName: 'Munnar', country: 'India', description: 'Misty Western Ghats hill station blanketed in emerald tea plantations and cool mountain valleys.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1650612157176-b9e3b50c24b6?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-27', cityName: 'Alleppey', country: 'India', description: 'Venice of the East, famous for tranquil palm-fringed Kerala backwaters and traditional houseboats.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1528034342377-c406327f14b7?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-28', cityName: 'Manali', country: 'India', description: 'Alpine resort town in Himachal Pradesh offering snow peaks, pine valleys, and adventure sports.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1652543393130-e30a1aad2959?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-29', cityName: 'Darjeeling', country: 'India', description: 'Queen of the Hills in West Bengal, celebrated for aromatic tea estates, Kanchenjunga views, and the Toy Train.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1671711847762-b8308b444a42?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-30', cityName: 'Shillong', country: 'India', description: 'Scotland of the East in Meghalaya, known for dramatic canyons, waterfalls, and living root bridges.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-31', cityName: 'Puducherry', country: 'India', description: 'Coastal union territory blending pastel French colonial streets, serene beaches, and Auroville calm.', tier: 'Tier 3', imageUrl: 'https://images.unsplash.com/photo-1662572594228-3aca8503b782?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-32', cityName: 'Madurai', country: 'India', description: 'Ancient temple city on the Vaigai River, home to the towering colorful gopurams of Meenakshi Temple.', tier: 'Tier 2', imageUrl: 'https://images.unsplash.com/photo-1544588440-fc7551331160?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-16', cityName: 'Paris', country: 'France', description: 'The City of Light, global center of art, fashion, gastronomy, and the Eiffel Tower.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-17', cityName: 'Tokyo', country: 'Japan', description: 'Ultramodern metropolis blending futuristic skyscrapers with ancient Shinto shrines.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-18', cityName: 'Rome', country: 'Italy', description: 'The Eternal City, home to 3,000 years of globally influential art, architecture, and the Colosseum.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-19', cityName: 'London', country: 'United Kingdom', description: 'Capital of the UK, filled with historic landmarks from Big Ben to the Tower of London.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-city-20', cityName: 'Dubai', country: 'United Arab Emirates', description: 'Global luxury hub known for futuristic architecture, Burj Khalifa, and desert adventures.', tier: 'Tier 1', imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80' }
];

const getCities = async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      return res.json(mockCities);
    }
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getCities, mockCities };
