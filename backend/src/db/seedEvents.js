const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

const SAMPLE_EVENTS = [
  {
    event_code: 'IND-AMD-01',
    name: 'Sabarmati Tech Summit 2027',
    venue: 'Tagore Memorial Hall, Ahmedabad, Gujarat',
    category: 'Technology',
    event_datetime: '2027-01-15T10:00:00+05:30',
    ticket_price: 999,
    total_seats: 250,
    seats_available: 250,
  },
  {
    event_code: 'IND-BHV-02',
    name: 'Bhavnagar Classical Sangeet Sandhya',
    venue: 'Yashwantrai Natyagruha, Bhavnagar, Gujarat',
    category: 'Music',
    event_datetime: '2027-01-20T19:00:00+05:30',
    ticket_price: 399,
    total_seats: 180,
    seats_available: 180,
  },
  {
    event_code: 'IND-SRT-03',
    name: 'Surat Startup & Design Conclave',
    venue: 'Sardar Patel Smarak Bhavan, Surat, Gujarat',
    category: 'Business',
    event_datetime: '2027-01-25T11:00:00+05:30',
    ticket_price: 799,
    total_seats: 150,
    seats_available: 150,
  },
  {
    event_code: 'IND-MUM-04',
    name: 'Mumbai Indie Music Festival',
    venue: 'NCPA Tata Theatre, Mumbai, Maharashtra',
    category: 'Music',
    event_datetime: '2027-02-02T18:30:00+05:30',
    ticket_price: 1999,
    total_seats: 300,
    seats_available: 0, // Sold-out event
  },
  {
    event_code: 'IND-PUN-05',
    name: 'Pune Stand-Up Comedy Night',
    venue: 'Bal Gandharva Rang Mandir, Pune, Maharashtra',
    category: 'Comedy',
    event_datetime: '2027-02-06T20:00:00+05:30',
    ticket_price: 499,
    total_seats: 200,
    seats_available: 200,
  },
  {
    event_code: 'IND-BLR-06',
    name: 'Bengaluru AI & Cloud Builders Day',
    venue: 'NIMHANS Convention Centre, Bengaluru, Karnataka',
    category: 'Technology',
    event_datetime: '2027-02-10T09:30:00+05:30',
    ticket_price: 1499,
    total_seats: 400,
    seats_available: 400,
  },
  {
    event_code: 'IND-DEL-07',
    name: 'Delhi Theatre & Literature Fest',
    venue: 'Kamani Auditorium, New Delhi, Delhi',
    category: 'Arts',
    event_datetime: '2027-02-14T17:00:00+05:30',
    ticket_price: 599,
    total_seats: 220,
    seats_available: 220,
  },
  {
    event_code: 'IND-JAI-08',
    name: 'Jaipur Heritage Folk & Fusion',
    venue: 'Birla Auditorium, Jaipur, Rajasthan',
    category: 'Culture',
    event_datetime: '2027-02-18T18:00:00+05:30',
    ticket_price: 699,
    total_seats: 280,
    seats_available: 280,
  },
  {
    event_code: 'IND-CHE-09',
    name: 'Chennai Carnatic & Contemporary',
    venue: 'Music Academy Auditorium, Chennai, Tamil Nadu',
    category: 'Music',
    event_datetime: '2027-02-22T18:30:00+05:30',
    ticket_price: 899,
    total_seats: 260,
    seats_available: 260,
  },
  {
    event_code: 'IND-HYD-10',
    name: 'Hyderabad Product & Engineering Summit',
    venue: 'Shilpakala Vedika, Hyderabad, Telangana',
    category: 'Technology',
    event_datetime: '2027-02-27T10:00:00+05:30',
    ticket_price: 1299,
    total_seats: 350,
    seats_available: 350,
  },
  {
    event_code: 'IND-KOL-11',
    name: 'Kolkata Rabindra Sangeet Evening',
    venue: 'Nazrul Mancha, Kolkata, West Bengal',
    category: 'Music',
    event_datetime: '2027-03-04T18:00:00+05:30',
    ticket_price: 349,
    total_seats: 240,
    seats_available: 240,
  },
  {
    event_code: 'IND-CHD-12',
    name: 'Chandigarh Acoustic & Sufi Live',
    venue: 'Tagore Theatre, Chandigarh, Chandigarh',
    category: 'Music',
    event_datetime: '2027-03-08T19:00:00+05:30',
    ticket_price: 749,
    total_seats: 190,
    seats_available: 190,
  },
  {
    event_code: 'IND-GOA-13',
    name: 'Goa Sunset Electronic & Indie',
    venue: 'Kala Academy Open Air, Panaji, Goa',
    category: 'Music',
    event_datetime: '2027-03-12T17:30:00+05:30',
    ticket_price: 2499,
    total_seats: 320,
    seats_available: 320,
  },
  {
    event_code: 'IND-LKO-14',
    name: 'Lucknow Awadhi Poetry & Ghazal Night',
    venue: 'Indira Gandhi Pratishthan, Lucknow, Uttar Pradesh',
    category: 'Culture',
    event_datetime: '2027-03-16T19:00:00+05:30',
    ticket_price: 449,
    total_seats: 210,
    seats_available: 210,
  },
  {
    event_code: 'IND-IDR-15',
    name: 'Indore Comedy & Storytelling Jam',
    venue: 'Ravindra Natya Griha, Indore, Madhya Pradesh',
    category: 'Comedy',
    event_datetime: '2027-03-20T19:30:00+05:30',
    ticket_price: 299,
    total_seats: 170,
    seats_available: 170,
  },
  {
    event_code: 'IND-KOC-16',
    name: 'Kochi Contemporary Art & Film Showcase',
    venue: 'JT Performing Arts Centre, Kochi, Kerala',
    category: 'Arts',
    event_datetime: '2027-03-24T17:00:00+05:30',
    ticket_price: 549,
    total_seats: 160,
    seats_available: 160,
  },
  {
    event_code: 'IND-BHO-17',
    name: 'Bhopal Lakefront Literature Meetup',
    venue: 'Bharat Bhavan, Bhopal, Madhya Pradesh',
    category: 'Arts',
    event_datetime: '2027-03-28T16:30:00+05:30',
    ticket_price: 299,
    total_seats: 140,
    seats_available: 140,
  },
  {
    event_code: 'IND-GUW-18',
    name: 'Guwahati Northeast Folk & Rock',
    venue: 'Srimanta Sankardev Kalakshetra, Guwahati, Assam',
    category: 'Music',
    event_datetime: '2027-04-02T18:00:00+05:30',
    ticket_price: 599,
    total_seats: 230,
    seats_available: 230,
  },
];

async function seed() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@ticketsetu.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword || !adminPassword.trim()) {
    console.error(
      'Seed failed: SEED_ADMIN_PASSWORD environment variable is required.'
    );
    process.exitCode = 1;
    await pool.end();
    return;
  }

  try {
    const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email) DO NOTHING`,
      ['TicketSetu Admin', adminEmail, adminPasswordHash]
    );

    for (const ev of SAMPLE_EVENTS) {
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, event_datetime, ticket_price, total_seats, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (event_code) DO NOTHING`,
        [
          ev.event_code,
          ev.name,
          ev.venue,
          ev.category,
          ev.event_datetime,
          ev.ticket_price,
          ev.total_seats,
          ev.seats_available,
        ]
      );
    }

    console.log(`Seeded admin user and ${SAMPLE_EVENTS.length} Indian events.`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
