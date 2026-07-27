const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');

async function run() {
  try {
    console.log("Connecting to DB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("DB Connected.");

    const Hackathon = mongoose.model('Hackathon', new mongoose.Schema({ bannerImage: String }, { strict: false }));
    
    const sampleBanners = [
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop'
    ];

    const list = await Hackathon.find({});
    for (let i = 0; i < list.length; i++) {
      const h = list[i];
      const img = sampleBanners[i % sampleBanners.length];
      await Hackathon.updateOne({ _id: h._id }, { $set: { bannerImage: img } });
      console.log(`Updated hackathon "${h.title}" banner to ${img}`);
    }

  } catch (err) {
    console.error("Error updating hackathon banners:", err);
  } finally {
    await mongoose.connection.close();
    console.log("Connection closed.");
  }
}

run();
