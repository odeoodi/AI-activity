const model = require("../services/gemini");

// function to create health plan guidelines

const generateHealthPlan = async (age, gender, healthGoal,dietPreference,workoutDays, req, res) => {
    const prompt = `I am a ${age} yearold ${gender}. 
                    My longterm health goal is: ${healthGoal} 
                    and my diet preference is ${dietPreference}.
                    I workout ${workoutDays} a week. Make me a healthplan that includes:
                    - meal plan
                    - workout plan
                    - suggestions for bettering life quality
                    Give the answer in JSON format following this schema format:
                    {
  "health_plan": {
    "age": 35,
    "gender": "female",
    "goal": "improve cardiovascular endurance",
    "diet_preference": "vegetarian",
    "workout_days_per_week": 4,
    "weekly_workout_schedule": [
      {
        "day": "Monday",
        "focus": "Cardio - Steady State",
        "activities": [
          { "name": "Treadmill Jog", "duration_minutes": 30, "intensity": "moderate" },
          { "name": "Cycling", "duration_minutes": 20, "intensity": "moderate" }
        ]
      },
      {
        "day": "Wednesday",
        "focus": "Interval Training",
        "activities": [
          { "name": "Running Intervals", "duration_minutes": 25, "intensity": "high" },
          { "name": "Rowing Machine", "duration_minutes": 15, "intensity": "moderate" }
        ]
      }
    ],
    "nutrition_guidelines": {
      "daily_calories": "2,000 kcal",
      "macronutrient_breakdown": {
        "protein": "90g",
        "carbs": "280g",
        "fats": "60g"
      },
      "meal_examples": [
        {
          "meal": "Breakfast",
          "foods": ["Oatmeal with almond milk and berries", "Scrambled tofu with spinach"]
        }
      ]
    },
    "lifestyle_recommendations": [
      "Aim for 7-8 hours of sleep per night",
      "Stay hydrated with at least 2 liters of water daily"
    ],
    "progress_tracking_tips": [
      "Track running distance and pace weekly",
      "Record resting heart rate each morning"
    ]
  }
}`

    try {
        const result = await model(prompt);
        return result.text;
    } catch (error) {
        res.status(500).json({message: error.message})
    }

}

const generateText4 = async (req, res) => {
    try {
        const { age, gender, healthGoal, dietPreference, workoutDays} = req.body;
        
        if (!age || !gender || !healthGoal || !dietPreference || !workoutDays ) {
            return res.status(400).json({ message: "All fields are required." });
        }
        
        const markdownResponse = await generateHealthPlan
        ( age, gender,
        healthGoal, dietPreference,
        workoutDays );

    const jsonMatch = markdownResponse.match(/```json\s*([\s\S]*?)\s*```/);
    
    if (!jsonMatch) {
      return res
        .status(500)
        .json({ error: "Invalid response format. No JSON found." });
    } 

    let healthPlan;
    try {
        healthPlan = JSON.parse(jsonMatch[1]);
        // Standardize caloric intake format if present
      if (healthPlan.health_plan?.nutrition_guidelines?.daily_calories) {
        const intakeRange = healthPlan.health_plan.nutrition_guidelines.daily_calories.match(/\d+/g);
        healthPlan.health_plan.nutrition_guidelines.daily_calories = {
          range: intakeRange ? intakeRange.join("-") : "Unknown",
          unit: "calories",
          notes: "Adjust based on individual needs and metabolism"
        };
      } 
    } catch (parseError) {
      return res.status(500).json({ error: "Error parsing JSON response." });
    }

    res.json(healthPlan)
} catch (err) {
    console.error("Error in generateResponse:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
}


module.exports = generateText4