const https = require("https");

const safeJsonParse = (text) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    const match = String(text || "").match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  }
};

const postJson = (url, headers, body) => {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);

    const req = https.request(
      {
        hostname: parsedUrl.hostname,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers
        }
      },
      (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          if (res.statusCode >= 400) {
            reject(new Error(data));
            return;
          }

          resolve(JSON.parse(data));
        });
      }
    );

    req.on("error", reject);
    req.write(JSON.stringify(body));
    req.end();
  });
};

const findValue = (text, labels) => {
  for (const label of labels) {
    const regex = new RegExp(`${label}\\s*:?\\s*([^\\n\\r]+)`, "i");
    const match = text.match(regex);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return "";
};

const extractAllDates = (text) => {
  const matches = text.match(/\b\d{4}-\d{2}-\d{2}\b/g);
  return matches || [];
};

const extractFacts = (text) => {
  const dates = extractAllDates(text);

  const travelerName = findValue(text, ["Traveler Name", "Passenger", "Traveler"]);
  const bookingReference = findValue(text, ["Booking Reference", "Booking ID", "PNR"]);
  const destination = findValue(text, ["Destination"]);
  const guests = findValue(text, ["Guests", "Travelers"]);
  const hotelName = findValue(text, ["Hotel Name"]);
  const hotelAddress = findValue(text, ["Address"]);
  const roomType = findValue(text, ["Room Type", "Room"]);
  const checkInDate = findValue(text, ["Check-in Date", "Check-in"]);
  const checkOutDate = findValue(text, ["Check-out Date", "Check-out"]);
  const specialNotes = findValue(text, ["Special Notes", "Notes", "Preferences"]);

  const flightNumbers = Array.from(
    text.matchAll(/Flight Number\s*:?\s*([A-Z0-9 ]+)/gi)
  ).map((item) => item[1].trim());

  const airlines = Array.from(text.matchAll(/Airline\s*:?\s*([^\n\r]+)/gi)).map(
    (item) => item[1].trim()
  );

  const fromLocations = Array.from(text.matchAll(/From\s*:?\s*([^\n\r]+)/gi)).map(
    (item) => item[1].trim()
  );

  const toLocations = Array.from(text.matchAll(/To\s*:?\s*([^\n\r]+)/gi)).map(
    (item) => item[1].trim()
  );

  const departureDates = Array.from(
    text.matchAll(/Departure Date\s*:?\s*(\d{4}-\d{2}-\d{2})/gi)
  ).map((item) => item[1].trim());

  const departureTimes = Array.from(
    text.matchAll(/Departure Time\s*:?\s*([^\n\r]+)/gi)
  ).map((item) => item[1].trim());

  const arrivalTimes = Array.from(
    text.matchAll(/Arrival Time\s*:?\s*([^\n\r]+)/gi)
  ).map((item) => item[1].trim());

  return {
    travelerName,
    bookingReference,
    destination,
    guests,
    hotelName,
    hotelAddress,
    roomType,
    checkInDate,
    checkOutDate,
    specialNotes,
    startDate: dates[0] || null,
    endDate: dates[dates.length - 1] || null,
    flightNumbers,
    airlines,
    fromLocations,
    toLocations,
    departureDates,
    departureTimes,
    arrivalTimes
  };
};

const buildFactsText = (facts) => {
  return JSON.stringify(facts, null, 2);
};

const buildPrompt = (extractedText, facts) => {
  return `
You are a senior travel product itinerary engine. Your job is to convert booking documents into a realistic, complete, customer-ready travel itinerary.

Return ONLY valid JSON. Do not use markdown. Do not explain.

CRITICAL RULES:
1. Use the extracted booking facts exactly when available.
2. Do not say "unknown destination" if destination, hotel, flight route, or city is present.
3. Preserve all booking fields in the output:
   traveler name, booking reference, flight numbers, airline names, airport names, dates, times, baggage, hotel name, address, room type, guests, check-in and check-out.
4. If the document has preferences or special notes, turn them into realistic suggestions.
5. Generate a full day-wise plan from start date to end date.
6. Include practical suggestions: airport buffer, check-in timing, local food, sightseeing, packing, local travel tips, and reminders.
7. If a field is missing, write a helpful fallback, but never ignore fields that are present.

Required JSON shape:
{
  "title": "Goa Beach Escape for Purva Potbhare",
  "destination": "Goa, India",
  "startDate": "2026-06-14",
  "endDate": "2026-06-18",
  "itineraryData": {
    "overview": "Detailed realistic overview using exact trip facts.",
    "travelers": "2 Adults or traveler name if guests are unavailable",
    "bookingSummary": {
      "travelerName": "string",
      "bookingReference": "string",
      "destination": "string",
      "tripDuration": "string",
      "preferences": ["string"]
    },
    "transport": [
      "Outbound: IndiGo 6E 204 from Delhi Indira Gandhi International Airport to Goa Manohar International Airport on 2026-06-14, 08:30 AM - 11:05 AM, seat 12A, baggage 15 kg check-in and 7 kg cabin.",
      "Return: Air India Express IX 622 from Goa Manohar International Airport to Delhi Indira Gandhi International Airport on 2026-06-18, departure 07:15 PM, arrival 09:55 PM."
    ],
    "accommodation": [
      "Casa Azul Beach Resort, Candolim Beach Road, North Goa. Deluxe Sea View Room for 2 Adults. Check-in 2026-06-14 at 02:00 PM. Check-out 2026-06-18 at 11:00 AM."
    ],
    "dayWisePlan": [
      {
        "day": 1,
        "date": "2026-06-14",
        "title": "Arrival in Goa and relaxed beach evening",
        "morning": "Use this slot for airport travel and boarding.",
        "afternoon": "Land at Goa Manohar International Airport, transfer to Casa Azul Beach Resort, and check in after 02:00 PM.",
        "evening": "Explore Candolim beach, choose a relaxed seaside cafe, and keep the evening light after travel.",
        "estimatedCost": "Moderate, mainly airport transfer and dinner.",
        "tips": ["Keep booking reference handy.", "Leave buffer time after landing before check-in."]
      }
    ],
    "notes": ["string"],
    "packingSuggestions": ["string"],
    "localTips": ["string"],
    "estimatedTimeline": ["string"]
  }
}

Detected booking facts:
${buildFactsText(facts)}

Raw extracted document text:
${extractedText.slice(0, 15000)}
`;
};

const asArray = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map(String);
  }

  if (value) {
    return [String(value)];
  }

  return [];
};

const buildTransportFallback = (facts) => {
  const items = [];

  if (facts.airlines[0] || facts.flightNumbers[0]) {
    items.push(
      `Outbound: ${facts.airlines[0] || "Airline"} ${facts.flightNumbers[0] || ""} from ${facts.fromLocations[0] || "origin airport"} to ${facts.toLocations[0] || facts.destination || "destination"} on ${facts.departureDates[0] || facts.startDate || "travel date"}, departure ${facts.departureTimes[0] || "time not provided"}, arrival ${facts.arrivalTimes[0] || "time not provided"}.`
    );
  }

  if (facts.airlines[1] || facts.flightNumbers[1]) {
    items.push(
      `Return: ${facts.airlines[1] || "Airline"} ${facts.flightNumbers[1] || ""} from ${facts.fromLocations[1] || facts.destination || "destination"} to ${facts.toLocations[1] || "return city"} on ${facts.departureDates[1] || facts.endDate || "return date"}, departure ${facts.departureTimes[1] || "time not provided"}, arrival ${facts.arrivalTimes[1] || "time not provided"}.`
    );
  }

  return items;
};

const buildAccommodationFallback = (facts) => {
  if (!facts.hotelName) {
    return [];
  }

  return [
    `${facts.hotelName}${facts.hotelAddress ? `, ${facts.hotelAddress}` : ""}. ${facts.roomType ? `Room: ${facts.roomType}. ` : ""}${facts.guests ? `Guests: ${facts.guests}. ` : ""}Check-in: ${facts.checkInDate || facts.startDate || "not provided"}. Check-out: ${facts.checkOutDate || facts.endDate || "not provided"}.`
  ];
};

const normalizeAiResult = (payload, aiModel, facts) => {
  const itineraryData = payload.itineraryData || {};
  const destination =
    payload.destination ||
    facts.destination ||
    facts.toLocations[0] ||
    "Travel Destination";

  const transport = asArray(itineraryData.transport);
  const accommodation = asArray(itineraryData.accommodation);

  return {
    title:
      payload.title ||
      `${destination} Itinerary${facts.travelerName ? ` for ${facts.travelerName}` : ""}`,
    destination,
    startDate: payload.startDate || facts.startDate || null,
    endDate: payload.endDate || facts.endDate || null,
    aiModel,
    itineraryData: {
      overview:
        itineraryData.overview ||
        `A personalized itinerary for ${destination}, built from uploaded booking details with transport, stay, timing, and local suggestions.`,
      travelers:
        itineraryData.travelers ||
        facts.guests ||
        facts.travelerName ||
        "Traveler details not clearly available",
      bookingSummary: {
        travelerName:
          itineraryData.bookingSummary?.travelerName || facts.travelerName || "",
        bookingReference:
          itineraryData.bookingSummary?.bookingReference ||
          facts.bookingReference ||
          "",
        destination:
          itineraryData.bookingSummary?.destination || destination,
        tripDuration:
          itineraryData.bookingSummary?.tripDuration ||
          `${facts.startDate || "Start date"} to ${facts.endDate || "End date"}`,
        preferences:
          asArray(itineraryData.bookingSummary?.preferences).length > 0
            ? asArray(itineraryData.bookingSummary.preferences)
            : asArray(facts.specialNotes)
      },
      transport:
        transport.length > 0 ? transport : buildTransportFallback(facts),
      accommodation:
        accommodation.length > 0
          ? accommodation
          : buildAccommodationFallback(facts),
      dayWisePlan: Array.isArray(itineraryData.dayWisePlan)
        ? itineraryData.dayWisePlan
        : [],
      notes: asArray(itineraryData.notes),
      packingSuggestions: asArray(itineraryData.packingSuggestions),
      localTips: asArray(itineraryData.localTips),
      estimatedTimeline: asArray(itineraryData.estimatedTimeline)
    }
  };
};

const generateWithGroq = async (extractedText, facts) => {
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  const response = await postJson(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`
    },
    {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a production travel itinerary JSON API. Extract every booking detail and return only valid JSON."
        },
        {
          role: "user",
          content: buildPrompt(extractedText, facts)
        }
      ],
      temperature: 0.2,
      response_format: {
        type: "json_object"
      }
    }
  );

  const content = response.choices?.[0]?.message?.content;
  const parsed = safeJsonParse(content || "");

  if (!parsed) {
    throw new Error("Groq returned invalid JSON");
  }

  return normalizeAiResult(parsed, `groq:${model}`, facts);
};

const generateWithOpenRouter = async (extractedText, facts) => {
  const model =
    process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct:free";

  const response = await postJson(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:5173",
      "X-Title": "TripForge AI"
    },
    {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a production travel itinerary JSON API. Extract every booking detail and return only valid JSON."
        },
        {
          role: "user",
          content: buildPrompt(extractedText, facts)
        }
      ],
      temperature: 0.2
    }
  );

  const content = response.choices?.[0]?.message?.content;
  const parsed = safeJsonParse(content || "");

  if (!parsed) {
    throw new Error("OpenRouter returned invalid JSON");
  }

  return normalizeAiResult(parsed, `openrouter:${model}`, facts);
};

const fallbackItinerary = (extractedText, facts) => {
  const destination =
    facts.destination || facts.toLocations[0] || "Travel Destination";

  return normalizeAiResult(
    {
      title: `${destination} Travel Itinerary`,
      destination,
      startDate: facts.startDate,
      endDate: facts.endDate,
      itineraryData: {
        overview: `This itinerary was generated from your booking details for ${destination}. It includes transport, accommodation, daily planning, packing suggestions, and practical reminders.`,
        travelers: facts.guests || facts.travelerName,
        bookingSummary: {
          travelerName: facts.travelerName,
          bookingReference: facts.bookingReference,
          destination,
          tripDuration: `${facts.startDate || "Start date"} to ${facts.endDate || "End date"}`,
          preferences: asArray(facts.specialNotes)
        },
        transport: buildTransportFallback(facts),
        accommodation: buildAccommodationFallback(facts),
        dayWisePlan: [
          {
            day: 1,
            date: facts.startDate || "Arrival day",
            title: `Arrival in ${destination}`,
            morning: "Keep tickets, IDs, booking reference, and baggage details ready before departure.",
            afternoon: facts.hotelName
              ? `Arrive, transfer to ${facts.hotelName}, and complete check-in formalities.`
              : "Arrive at the destination and transfer to your accommodation.",
            evening: "Keep the first evening relaxed with nearby food, a short walk, and rest.",
            estimatedCost: "Moderate, depending on transfers and meals.",
            tips: ["Keep buffer time after arrival.", "Save hotel address offline."]
          },
          {
            day: 2,
            date: "Main exploration day",
            title: `${destination} sightseeing and local experiences`,
            morning: "Start early with a popular local attraction or beach/city walk.",
            afternoon: "Try local food and visit nearby markets or cafes.",
            evening: "Plan a sunset spot or relaxed dinner based on your preferences.",
            estimatedCost: "Flexible based on activities.",
            tips: ["Carry water.", "Avoid overpacking the day."]
          }
        ],
        notes: [
          "Verify flight terminals, baggage rules, hotel check-in policy, and booking reference before travel.",
          "Keep printed and digital copies of all tickets and hotel confirmations."
        ],
        packingSuggestions: [
          "Government ID or passport",
          "Flight and hotel booking confirmations",
          "Phone charger and power bank",
          "Weather-appropriate clothing",
          "Basic medicines",
          "Comfortable footwear"
        ],
        localTips: [
          "Use trusted airport transfer options.",
          "Keep emergency contacts saved.",
          "Leave buffer time between airport arrival and hotel check-in."
        ],
        estimatedTimeline: [
          "Before departure: verify tickets, baggage, ID, and booking reference.",
          "Arrival day: flight, transfer, check-in, and relaxed evening.",
          "Middle days: sightseeing, food, cafes, local markets, and preferred activities.",
          "Departure day: check out on time and reach airport with buffer."
        ]
      }
    },
    "fallback-generator",
    facts
  );
};

const generateItineraryFromText = async (extractedText) => {
  const facts = extractFacts(extractedText);

  if (process.env.GROQ_API_KEY) {
    try {
      return await generateWithGroq(extractedText, facts);
    } catch (error) {
      console.error(`Groq generation failed: ${error.message}`);
    }
  }

  if (process.env.OPENROUTER_API_KEY) {
    try {
      return await generateWithOpenRouter(extractedText, facts);
    } catch (error) {
      console.error(`OpenRouter generation failed: ${error.message}`);
    }
  }

  return fallbackItinerary(extractedText, facts);
};

module.exports = {
  generateItineraryFromText
};