const Attraction = require('../models/Attraction');
const Review = require('../models/Review');
const User = require('../models/User');

const GOOGLE_TEXT_SEARCH_URL = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
const GOOGLE_PLACE_DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json';

// In-Memory Database for Mock Mode with rich places & Unsplash photos
const mockAttractions = [
  { _id: 'mock-attraction-1', cityName: 'Mumbai', name: 'Gateway of India', description: 'Iconic 20th-century basalt arch monument overlooking the Arabian Sea.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-2', cityName: 'Mumbai', name: 'Marine Drive', description: 'Famous 3.6-km long boulevard along the South Mumbai coast, known as Queen’s Necklace.', category: 'Nature', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-3', cityName: 'Delhi', name: 'Red Fort', description: 'Historic Mughal fortress and UNESCO World Heritage site standing in Old Delhi.', category: 'Historical', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-4', cityName: 'Delhi', name: 'Qutub Minar', description: '73-meter tall victory tower built of red sandstone and marble in 1193.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-5', cityName: 'Agra', name: 'Taj Mahal', description: 'Ivory-white marble mausoleum on Yamuna river, one of the 7 Wonders of the World.', category: 'Historical', rating: 5.0, imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-6', cityName: 'Jaipur', name: 'Hawa Mahal', description: 'The Palace of Winds constructed of red and pink sandstone with 953 windows.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-7', cityName: 'Jaipur', name: 'Amber Palace', description: 'Magnificent hilltop fort overlooks Maota Lake with opulent mirror halls.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-8', cityName: 'Udaipur', name: 'City Palace Udaipur', description: 'Sprawling palace complex built over 400 years overlooking Lake Pichola.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-9', cityName: 'Amritsar', name: 'Golden Temple', description: 'Holiest shrine of Sikhism, bathed in gold and surrounded by the Sacred Pool.', category: 'Spiritual', rating: 5.0, imageUrl: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-10', cityName: 'Kolkata', name: 'Victoria Memorial', description: 'Grand white marble building dedicated to Queen Victoria, surrounded by gardens.', category: 'Historical', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-11', cityName: 'Varanasi', name: 'Dashashwamedh Ghat', description: 'Spectacular riverfront ghat on the Ganges where daily evening Ganga Aarti takes place.', category: 'Spiritual', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-12', cityName: 'Chennai', name: 'Marina Beach', description: 'Longest natural urban beach in India stretching 13 km along the Coromandel coast.', category: 'Nature', rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-13', cityName: 'Goa', name: 'Baga Beach', description: 'Vibrant beach destination known for water sports, golden sands, and shacks.', category: 'Nature', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-14', cityName: 'Visakhapatnam', name: 'Araku Valley', description: 'Breathtaking hill station with coffee plantations, waterfalls, and tribal museums.', category: 'Nature', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1627916607164-7b20241db935?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-15', cityName: 'Hyderabad', name: 'Charminar', description: '16th-century mosque with four grand minarets located in the heart of Hyderabad.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-16', cityName: 'Bengaluru', name: 'Lalbagh Botanical Garden', description: '240-acre botanical garden housing thousands of rare plant species and glasshouse.', category: 'Nature', rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-17', cityName: 'Paris', name: 'Eiffel Tower', description: 'Global iconic wrought-iron tower standing 330m tall on the Champ de Mars.', category: 'Landmark', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-18', cityName: 'Paris', name: 'Louvre Museum', description: 'The world’s largest art museum, home to Da Vinci’s Mona Lisa and Venus de Milo.', category: 'Art', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-19', cityName: 'Tokyo', name: 'Mount Fuji', description: 'Japan’s highest peak and sacred volcano surrounded by lakes and cherry blossoms.', category: 'Nature', rating: 5.0, imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-20', cityName: 'Tokyo', name: 'Senso-ji Temple', description: 'Tokyo’s oldest Buddhist temple located in historic Asakusa district.', category: 'Spiritual', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-21', cityName: 'Rome', name: 'Colosseum', description: 'Ancient Roman amphitheater built under the Flavian emperors in 80 AD.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-22', cityName: 'London', name: 'Big Ben & Parliament', description: 'Iconic clock tower and Palace of Westminster on the River Thames.', category: 'Landmark', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-23', cityName: 'Dubai', name: 'Burj Khalifa', description: 'The tallest skyscraper in the world standing at 828 meters with observation decks.', category: 'Landmark', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-24', cityName: 'Shimla', name: 'The Ridge & Mall Road', description: 'Scenic open promenade in the heart of Shimla offering sweeping views of snow-capped Himalayan peaks.', category: 'Landmark', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1610178009236-02461f18b272?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-25', cityName: 'Shimla', name: 'Christ Church Shimla', description: 'Second oldest church in North India, famous for its neo-Gothic yellow silhouette and stained glass.', category: 'Historical', rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1711094254216-a42dc1b0c405?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-26', cityName: 'Kochi', name: 'Fort Kochi & Backwaters', description: 'Historic coastal quarter lined with spice warehouses, colonial streets, and iconic fishing nets.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1652341483167-b3888279045e?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-27', cityName: 'Leh Ladakh', name: 'Pangong Tso Lake', description: 'Breathtaking high-altitude salt lake at 4,225m famous for shifting shades of turquoise and cobalt blue.', category: 'Nature', rating: 5.0, imageUrl: 'https://images.unsplash.com/photo-1652204597589-962156b9483d?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-28', cityName: 'Leh Ladakh', name: 'Shanti Stupa & Leh Valley', description: 'White-domed Buddhist stupa perched on a hilltop overlooking Leh town and rugged Karakoram peaks.', category: 'Spiritual', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-29', cityName: 'Mysuru', name: 'Mysore Palace', description: 'Opulent Indo-Saracenic royal palace famous for its carved teakwood ceilings and 97,000 evening lights.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1659126574791-13313aa424bd?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-30', cityName: 'Hampi', name: 'Virupaksha Temple & Ruins', description: 'Sacred 7th-century temple complex and stone chariot amid the monumental UNESCO ruins of Hampi.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1781079982555-cadba0a3d71a?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-31', cityName: 'Rishikesh', name: 'Lakshman Jhula & Ganga Valley', description: 'Iconic river valley in Rishikesh famed for suspension bridges, yoga ashrams, and evening Ganga Aarti.', category: 'Spiritual', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1793765321137-975858f3daed?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-32', cityName: 'Rishikesh', name: 'Triveni Ghat Riverside', description: 'Serene hillside riverbanks where travelers gather for river rafting, meditation, and floating lamps.', category: 'Nature', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1606667544139-81e47935d769?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-33', cityName: 'Jaisalmer', name: 'Jaisalmer Golden Fort', description: 'Massive living sandstone fortress rising above the Thar Desert, glowing gold under desert sunsets.', category: 'Historical', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1713682995521-22ec819b50ac?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-34', cityName: 'Munnar', name: 'Munnar Tea Gardens', description: 'Endless rolling hills carpeted with lush green tea estates wrapped in cool Western Ghats mist.', category: 'Nature', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1650612157176-b9e3b50c24b6?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-35', cityName: 'Munnar', name: 'Yellappetty Misty Hills', description: 'High-elevation mountain ridge above Munnar offering panoramic valley views and cardamom trails.', category: 'Nature', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1644132394073-e9bcd572aaac?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-36', cityName: 'Alleppey', name: 'Alleppey Backwaters', description: 'Network of palm-lined canals and lagoons best explored aboard traditional wooden kettuvallam houseboats.', category: 'Nature', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1528034342377-c406327f14b7?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-37', cityName: 'Manali', name: 'Beas Riverside & Old Manali', description: 'Charming pine-lined valley along the rushing Beas River, dotted with cozy cafes and apple orchards.', category: 'Nature', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1652543393130-e30a1aad2959?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-38', cityName: 'Manali', name: 'Solang Valley Snow Peaks', description: 'High-altitude adventure valley surrounded by snow-clad Himalayan summits for paragliding and skiing.', category: 'Nature', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1679407985739-b6df6dcf2e44?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-39', cityName: 'Darjeeling', name: 'Darjeeling Himalayan Toy Train', description: 'UNESCO heritage narrow-gauge steam railway winding past misty tea slopes and Himalayan vistas.', category: 'Landmark', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1671711847762-b8308b444a42?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-40', cityName: 'Shillong', name: 'Laitlum Canyons', description: 'Dramatic cliffside viewpoint near Shillong overlooking emerald gorges and terraced Meghalaya valleys.', category: 'Nature', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-41', cityName: 'Puducherry', name: 'White Town French Quarter', description: 'Tree-lined avenues of mustard-yellow colonial villas, bougainvillea walls, and artisan bakeries.', category: 'Historical', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1662572594228-3aca8503b782?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-42', cityName: 'Puducherry', name: 'Promenade & Rock Beach', description: 'Breezy Bay of Bengal seafront walkway lined with vibrant heritage facades and coastal waves.', category: 'Nature', rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1724915781610-a07a906a8602?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'mock-attraction-43', cityName: 'Madurai', name: 'Meenakshi Amman Temple', description: 'Iconic Dravidian temple complex adorned with thousands of brightly painted mythical sculptures.', category: 'Spiritual', rating: 5.0, imageUrl: 'https://images.unsplash.com/photo-1544588440-fc7551331160?auto=format&fit=crop&w=1200&q=80' }
];

const toGoogleReview = (review, attractionId) => ({
  _id: `google-${attractionId}-${review.time || Date.now()}-${review.author_name || 'guest'}`,
  user: {
    name: review.author_name || 'Google User'
  },
  rating: Number(review.rating) || 0,
  comment: review.text || '',
  source: 'google',
  createdAt: review.time ? new Date(review.time * 1000) : new Date(),
  googleAuthorUrl: review.author_url || null,
  relativeTimeDescription: review.relative_time_description || null
});

const fetchGoogleReviewsForAttraction = async (attraction) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey || !attraction?.name || !attraction?.cityName) {
    return [];
  }

  const query = encodeURIComponent(`${attraction.name}, ${attraction.cityName}`);
  const textSearchResponse = await fetch(`${GOOGLE_TEXT_SEARCH_URL}?query=${query}&key=${apiKey}`);

  if (!textSearchResponse.ok) {
    throw new Error(`Google text search failed with status ${textSearchResponse.status}`);
  }

  const textSearchData = await textSearchResponse.json();
  const placeId = textSearchData?.results?.[0]?.place_id;

  if (!placeId) {
    return [];
  }

  const detailsResponse = await fetch(
    `${GOOGLE_PLACE_DETAILS_URL}?place_id=${placeId}&fields=reviews&reviews_sort=newest&key=${apiKey}`
  );

  if (!detailsResponse.ok) {
    throw new Error(`Google place details failed with status ${detailsResponse.status}`);
  }

  const detailsData = await detailsResponse.json();
  const googleReviews = detailsData?.result?.reviews || [];

  return googleReviews.map((review) => toGoogleReview(review, attraction._id.toString()));
};

const getAttractions = async (req, res) => {
  try {
    const { search, category } = req.query;

    if (process.env.MOCK_DATABASE === 'true') {
      let filtered = [...mockAttractions];
      if (search) {
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.cityName.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase())
        );
      }
      if (category && category.toLowerCase() !== 'all') {
        filtered = filtered.filter(item => item.category.toLowerCase() === category.toLowerCase());
      }
      return res.json(filtered);
    }

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { cityName: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    const attractions = await Attraction.find(query);
    res.json(attractions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addReview = async (req, res) => {
  try {
    const { attractionId, rating, comment } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      const review = {
        _id: `mock-review-${Date.now()}`,
        user: { name: req.user?.name || 'Explorer' },
        attraction: attractionId,
        rating: Number(rating),
        comment,
        source: 'local',
        createdAt: new Date()
      };
      global.mockReviews = global.mockReviews || [];
      global.mockReviews.unshift(review);
      return res.status(201).json({ message: 'Review added successfully (Mock Mode)', review });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }
    const review = new Review({
      user: req.user.id,
      attraction: attractionId,
      rating,
      comment,
      imageUrl
    });
    await review.save();
    res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getReviews = async (req, res) => {
  try {
    const { attractionId } = req.params;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockReviews = global.mockReviews || [];
      const reviews = global.mockReviews.filter(r => r.attraction === attractionId);
      return res.json(reviews);
    }

    const [dbReviews, attraction] = await Promise.all([
      Review.find({ attraction: attractionId }).populate('user', 'name').sort({ createdAt: -1 }),
      Attraction.findById(attractionId)
    ]);

    if (!attraction) {
      return res.status(404).json({ message: 'Attraction not found' });
    }

    let googleReviews = [];
    try {
      googleReviews = await fetchGoogleReviewsForAttraction(attraction);
    } catch (googleError) {
      console.error('Google reviews fetch failed:', googleError.message);
    }

    const localReviews = dbReviews.map((review) => ({
      ...review.toObject(),
      source: 'local'
    }));

    const combinedReviews = [...googleReviews, ...localReviews].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json(combinedReviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addToFavorites = async (req, res) => {
  try {
    const { attractionId } = req.body;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockFavorites = global.mockFavorites || [];
      if (!global.mockFavorites.includes(attractionId)) {
        global.mockFavorites.push(attractionId);
      }
      return res.json({ message: 'Added to favorites (Mock Mode)' });
    }

    const user = await User.findById(req.user.id);
    if (!user.favorites.includes(attractionId)) {
      user.favorites.push(attractionId);
      await user.save();
    }
    res.json({ message: 'Added to favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getFavorites = async (req, res) => {
  try {
    if (process.env.MOCK_DATABASE === 'true') {
      global.mockFavorites = global.mockFavorites || [];
      const favs = mockAttractions.filter(item => global.mockFavorites.includes(item._id));
      return res.json(favs);
    }

    const user = await User.findById(req.user.id).populate('favorites');
    res.json(user.favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeFromFavorites = async (req, res) => {
  try {
    const { attractionId } = req.params;

    if (process.env.MOCK_DATABASE === 'true') {
      global.mockFavorites = global.mockFavorites || [];
      global.mockFavorites = global.mockFavorites.filter(id => id !== attractionId);
      return res.json({ message: 'Removed from favorites (Mock Mode)' });
    }

    const user = await User.findById(req.user.id);
    user.favorites = user.favorites.filter(id => id.toString() !== attractionId);
    await user.save();
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAttractions, addReview, getReviews, addToFavorites, getFavorites, removeFromFavorites, mockAttractions };
