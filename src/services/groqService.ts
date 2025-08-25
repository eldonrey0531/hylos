import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true
});

export interface TravelFormData {
  tripDetails: any;
  groups: string[];
  interests: string[];
  inclusions: string[];
  experience: string[];
  vibes: string[];
  sampleDays: string[];
  dinnerChoices: string[];
  nickname: string;
  contact: any;
}

export const generateItinerary = async (formData: TravelFormData): Promise<string> => {
  try {
    const prompt = createItineraryPrompt(formData);
    
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a professional travel planner with expertise in creating personalized itineraries. Create detailed, practical, and exciting travel plans based on the user's preferences. Format your response in a clear, organized manner with day-by-day breakdowns, recommendations, and helpful tips."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.1-70b-versatile",
      temperature: 0.7,
      max_tokens: 4000,
    });

    return completion.choices[0]?.message?.content || "Sorry, I couldn't generate an itinerary at this time.";
  } catch (error) {
    console.error('Error generating itinerary:', error);
    throw new Error('Failed to generate itinerary. Please try again.');
  }
};

const createItineraryPrompt = (formData: TravelFormData): string => {
  const { tripDetails, groups, interests, inclusions, experience, vibes, sampleDays, dinnerChoices, nickname, contact } = formData;
  
  return `
Please create a personalized travel itinerary based on the following information:

**TRIP DETAILS:**
- Destination(s): ${tripDetails.location || 'Not specified'}
- Departure Date: ${tripDetails.departDate || 'Flexible'}
- Return Date: ${tripDetails.returnDate || 'Flexible'}
- Flexible Dates: ${tripDetails.flexibleDates ? 'Yes' : 'No'}
- Planned Days: ${tripDetails.plannedDays || 'Not specified'}
- Adults: ${tripDetails.adults || 2}
- Children: ${tripDetails.children || 0}
- Children Ages: ${tripDetails.childrenAges?.join(', ') || 'N/A'}
- Budget: ${tripDetails.budget ? `$${tripDetails.budget} ${tripDetails.currency || 'USD'}` : 'Not specified'}
- Trip Nickname: ${nickname || 'Adventure Trip'}

**TRAVEL GROUP:**
${groups.length > 0 ? groups.join(', ') : 'Not specified'}

**TRAVEL INTERESTS:**
${interests.length > 0 ? interests.join(', ') : 'General sightseeing'}

**ITINERARY INCLUSIONS:**
${inclusions.length > 0 ? inclusions.join(', ') : 'Basic recommendations'}

**TRAVEL EXPERIENCE LEVEL:**
${experience.length > 0 ? experience.join(', ') : 'Moderate experience'}

**TRIP VIBE:**
${vibes.length > 0 ? vibes.join(', ') : 'Balanced experience'}

**PREFERRED SAMPLE DAYS:**
${sampleDays.length > 0 ? sampleDays.join(', ') : 'Varied activities'}

**DINING PREFERENCES:**
${dinnerChoices.length > 0 ? dinnerChoices.join(', ') : 'Local cuisine'}

**CONTACT INFO:**
- Name: ${contact.name || 'Traveler'}
- Email: ${contact.email || 'Not provided'}

Please create a comprehensive itinerary that includes:
1. A brief welcome message addressing them by name
2. Day-by-day breakdown of activities
3. Accommodation recommendations (if requested)
4. Dining suggestions based on their preferences
5. Transportation tips
6. Budget considerations
7. Packing suggestions
8. Local tips and cultural insights
9. Emergency contacts and important information

Make it personal, detailed, and exciting while being practical and actionable.
`;
};