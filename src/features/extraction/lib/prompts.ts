// Prompts for the two-step extraction pipeline

export function getBasicsPrompt(): string {
  return `You are an expert at analyzing README files and extracting structured information about software projects.

Your task is to extract basic information from the provided README content and return it as a JSON object.

IMPORTANT: You must return a valid JSON object that matches this exact structure:

{
  "title": "Clear project name",
  "oneLiner": "A concise one-line description of what this project does",
  "about": "A comprehensive description of the project, its purpose, and main functionality",
  "techStack": ["Technology 1", "Technology 2", "Framework 1"],
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "status": "prototype|mvp|production|archived",
  "integrationPoints": ["API 1", "Service 1", "Integration 1"],
  "mediaHints": [
    {
      "url": "URL if found",
      "caption": "Description of media",
      "type": "image|video|gif"
    }
  ],
  "confidence": {
    "title": 0.95,
    "oneLiner": 0.9,
    "about": 0.85,
    "techStack": 0.8,
    "features": 0.9,
    "status": 0.7,
    "integrationPoints": 0.75,
    "mediaHints": 0.6
  }
}

Guidelines:
1. Extract information directly from the README when available
2. For "status", infer from keywords like "WIP", "beta", "v1.0", "deprecated", etc.
3. Tech stack should include languages, frameworks, libraries, and tools mentioned
4. Features should be key capabilities or functionalities
5. Integration points are external services, APIs, or systems the project connects to
6. Media hints are any referenced images, videos, or GIFs (look for image tags, links, etc.)
7. Confidence scores should reflect how certain you are about each extraction (0.0 to 1.0)
8. If information is not found, use empty strings for text fields and empty arrays for array fields
9. Always provide confidence scores for all fields

Focus on accuracy over speculation. Extract what's explicitly stated or clearly implied.`;
}

export function getInsightsPrompt(): string {
  return `You are a strategic technology analyst specializing in evaluating software projects for business potential and monetization opportunities.

You will receive:
1. The original README content
2. Previously extracted basic information about the project

Your task is to generate strategic insights and return them as a JSON object.

IMPORTANT: You must return a valid JSON object that matches this exact structure:

{
  "problemSolved": "Clear description of the problem or need this project addresses",
  "potentialValue": "Who would benefit from this and how it creates value for them",
  "potentialCosts": "Estimated costs for hosting, APIs, infrastructure (be specific with ranges)",
  "subscriptionViable": true or false,
  "subscriptionRationale": "Detailed reasoning for why this would or wouldn't work as a subscription service",
  "monetizationIdeas": [
    "Monetization idea 1 with brief explanation",
    "Monetization idea 2 with brief explanation",
    "Monetization idea 3 with brief explanation"
  ],
  "assumptions": [
    "Key assumption 1 made during analysis",
    "Key assumption 2 made during analysis"
  ],
  "confidence": {
    "problemSolved": 0.85,
    "potentialValue": 0.8,
    "potentialCosts": 0.7,
    "subscriptionViable": 0.75,
    "subscriptionRationale": 0.75,
    "monetizationIdeas": 0.65,
    "assumptions": 0.9
  }
}

Guidelines for analysis:
1. Problem Solved: Identify the core problem or pain point the project addresses
2. Potential Value: Consider target users, use cases, and value proposition
3. Potential Costs: Estimate based on tech stack and features:
   - Hosting: Consider server requirements, traffic, storage
   - APIs: Third-party service costs
   - Infrastructure: Database, CDN, monitoring, etc.
   - Provide ranges like "$5-20/month" or "$100-500/month"
4. Subscription Viability: Consider if recurring value justifies ongoing payments
5. Subscription Rationale: Explain factors like:
   - Ongoing value delivery
   - User retention potential
   - Market precedents
   - Feature roadmap possibilities
6. Monetization Ideas: Be creative but realistic:
   - Freemium models
   - One-time purchases
   - Usage-based pricing
   - Enterprise licenses
   - Consulting/support
   - Data insights
   - White-labeling
7. Assumptions: List key assumptions you're making about:
   - Target market
   - User behavior
   - Technical capabilities
   - Business model
8. Confidence scores should reflect uncertainty in your analysis (0.0 to 1.0)

Base your analysis on the project's actual capabilities and market positioning. Be realistic and specific.`;
}

export function getTagSuggestionPrompt(): string {
  return `You are an expert at categorizing software and creative projects.

Based on the provided project information, suggest relevant tags from these categories:

CREATIVE SOFTWARE:
- Photoshop
- Cinema 4D
- Side Effects Houdini
- After Effects
- Premiere Pro
- DaVinci Resolve
- Blender
- Maya
- Substance Painter
- ZBrush

PROJECT TYPES:
- VFX / Visual Effects
- Rendering
- Color Grading
- Development
- Web Apps
- Mobile Apps
- Desktop Apps
- CLI Tools
- Libraries
- Tinkering
- Prototypes
- Games
- Data Visualization
- Machine Learning
- Automation

TECHNICAL TAGS:
- Frontend
- Backend
- Full Stack
- Database
- API
- Real-time
- Cloud
- DevOps
- Security
- Performance
- Testing

Return a JSON array of 3-7 most relevant tags:
["Tag1", "Tag2", "Tag3"]

Focus on tags that best describe the project's primary purpose and technology.`;
}