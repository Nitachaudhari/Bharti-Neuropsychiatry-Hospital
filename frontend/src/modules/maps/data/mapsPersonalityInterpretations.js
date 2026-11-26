/**
 * MAPS Adult Personality Assessment - 20 Dimension Easy-to-Understand Interpretations
 * Written in plain, clear, everyday English so every non-doctor / regular person can easily understand.
 * Classification: Low (Sten 1-3), Average / Moderate (Sten 4-7), High (Sten 8-10+)
 */

export function getStenClassificationLevel(sten) {
  const val = Number(sten);
  if (isNaN(val)) return 'average';
  if (val >= 8) return 'high';
  if (val <= 3) return 'low';
  return 'average';
}

export const MAPS_INTERPRETATIONS = {
  // 1. Adaptability (Ad)
  Ad: {
    code: "Ad",
    name: "Adaptability",
    high: {
      shortMeaning: "Highly flexible and accommodating. Adjusts easily when plans or environments change.",
      detailedExplanation: `A high score in Adaptability means the person adjusts quickly and comfortably when circumstances change. They do not get easily upset when plans change unexpectedly, and they are happy to modify their approach to fit new situations, new roles, or different people.

In everyday life, this person copes well with new environments and changing routines. When a problem arises or a new responsibility is introduced, they naturally look for new solutions rather than sticking strictly to old habits.

In social and team settings, they are easygoing and cooperative. They are willing to compromise and listen to different viewpoints to keep working relationships smooth and harmonious.

Possible strengths include being versatile, open-minded, and easy to work with in fast-changing settings. A possible area for attention is making sure they maintain firm personal boundaries and stick to core priorities so they do not over-accommodate others at their own expense.`,
      behaviouralCharacteristics: [
        "Adjusts easily when daily plans or routines change",
        "Comfortable trying new ways of doing things",
        "Modifies behavior to fit different people and situations",
        "Remains calm when unexpected tasks appear"
      ],
      practicalInterpretation: "Works great in fast-paced or changing environments. It helps to set clear priorities so they stay focused on main goals.",
      strengths: [
        "High flexibility in new situations",
        "Smooth transition when rules or roles change",
        "Open to new ideas and suggestions",
        "Cooperative and easy to get along with"
      ],
      areasForAttention: [
        "Setting firm boundaries when accommodating others",
        "Keeping a steady routine for long-term projects",
        "Avoiding unnecessary compromises when a firm stance is needed",
        "Staying focused on primary goals amidst shifting demands"
      ]
    },
    low: {
      shortMeaning: "Prefers fixed routines and predictability. Likes steady, established ways of doing things.",
      detailedExplanation: `A low score in Adaptability means the person prefers consistency, clear rules, and familiar routines. They work best when they know exactly what to expect each day and when guidelines stay steady. Sudden or frequent changes can feel uncomfortable or disruptive for them.

In daily tasks, this person relies on proven methods that have worked well in the past. They prefer to stick to established procedures rather than changing direction quickly without a clear, logical reason.

In team settings, their preference for routine brings stability, dependability, and order to the group. They make sure core standards and rules are respected. However, they may need extra time or clear explanations before accepting big changes.

Possible strengths include reliability, consistency, and dedication to quality standards. A possible area for attention is developing openness to new methods when unexpected changes happen.`,
      behaviouralCharacteristics: [
        "Prefers predictable schedules and clear instructions",
        "Takes time to adjust to sudden changes or pivots",
        "Relies on tested, reliable methods that work",
        "Appreciates advance notice before trying new approaches"
      ],
      practicalInterpretation: "Provides strong consistency and reliability. Gives best results when given advance notice and clear reasons before changing routines.",
      strengths: [
        "High reliability in daily routines",
        "Maintains consistent standards and quality",
        "Brings stability to teams during confusing times",
        "Strong commitment to established rules"
      ],
      areasForAttention: [
        "Building comfort with sudden or unexpected changes",
        "Reducing hesitation when new tools or methods are introduced",
        "Managing stress caused by shifting schedules",
        "Adapting more quickly when quick pivots are required"
      ]
    },
    average: {
      shortMeaning: "Balanced approach to change. Adapts when necessary while keeping a reliable routine.",
      detailedExplanation: `A moderate score in Adaptability means the person has a balanced approach to change. They are not overly rigid, nor do they change directions aimlessly. They can adjust smoothly when there is a good reason, but they also appreciate having a steady daily structure.

In practical situations, this person handles routine changes calmly as long as the purpose is clear. They can switch tasks when required, but they still value organized working habits.

In social settings, they cooperate well with different personalities. They know how to compromise when helpful, while still keeping their own standards and personal priorities intact.

Overall, this score reflects a practical and grounded attitude—flexing when needed, but holding onto helpful routines for day-to-day productivity.`,
      behaviouralCharacteristics: [
        "Adapts reasonably well when situations require it",
        "Keeps a comfortable balance between routine and flexibility",
        "Accepts change smoothly when given a clear explanation",
        "Works comfortably with a variety of people"
      ],
      practicalInterpretation: "Demonstrates balanced adaptability. Adjusts to change comfortably without losing focus on core work routines.",
      strengths: [
        "Practical and realistic approach to change",
        "Balances tradition with new methods",
        "Steady performance under normal daily variations",
        "Healthy personal boundaries without being stubborn"
      ],
      areasForAttention: [
        "Knowing when to flex versus when to stand firm",
        "Communicating clearly during periods of transition",
        "Ensuring active engagement during major organizational shifts"
      ]
    }
  },

  // 2. Achievement Motivation (Am)
  Am: {
    code: "Am",
    name: "Achievement Motivation",
    high: {
      shortMeaning: "Ambitious and goal-driven. Determined to accomplish targets and advance.",
      detailedExplanation: `A high score in Achievement Motivation indicates strong ambition and a desire to succeed. This person is motivated by achieving clear goals, reaching milestones, and improving their skills. They hold themselves to high standards and enjoy taking on challenges that lead to personal or professional progress.

In daily work, they show great energy and persistence. They do not give up easily when facing difficult tasks, and they feel most satisfied when they can see clear, measurable progress in what they do.

In professional environments, their drive often inspires high performance in those around them. They naturally look for ways to improve efficiency, learn new skills, and achieve top results.

Key strengths include high productivity, self-motivation, and task dedication. Areas for attention involve pacing themselves to avoid burnout and being patient with team members who move at a different speed.`,
      behaviouralCharacteristics: [
        "Sets clear targets and works hard to reach them",
        "Shows high energy and persistence until tasks are complete",
        "Actively looks for opportunities to grow and improve",
        "Feels satisfied when achieving measurable success"
      ],
      practicalInterpretation: "Thrives in goal-oriented roles with clear targets. Best supported by rewarding performance and providing opportunities for growth.",
      strengths: [
        "Strong goal focus and high productivity",
        "Self-starter attitude with proactive initiative",
        "High determination when facing obstacles",
        "Continuous desire to learn and improve"
      ],
      areasForAttention: [
        "Pacing energy to prevent physical exhaustion",
        "Staying patient with colleagues who work at a calmer pace",
        "Balancing ambition with rest and personal time",
        "Focusing on top priorities rather than taking on too much"
      ]
    },
    low: {
      shortMeaning: "Content and steady. Values work-life balance and a relaxed pace over intense competition.",
      detailedExplanation: `A low score in Achievement Motivation means the person values personal well-being, work-life balance, and steady routines over aggressive competition or high-pressure targets. They are satisfied with manageable expectations and prefer a comfortable, balanced lifestyle.

In daily responsibilities, this person works at a calm, unhurried pace. They prefer clear, straightforward assignments over high-stress or risky projects that require constant pushing.

In team settings, they provide a grounded, non-competitive presence. They do not create internal rivalry and are easy to collaborate with, though they may benefit from encouragement to stretch their potential.

Key strengths include steady performance, low stress levels, and contentment with current responsibilities. Areas for attention involve building inner drive and setting personal goals for steady growth.`,
      behaviouralCharacteristics: [
        "Prefers a calm, manageable work pace",
        "Values personal lifestyle balance over high-status targets",
        "Content with straightforward, predictable responsibilities",
        "Avoids unnecessary workplace rivalry or stress"
      ],
      practicalInterpretation: "Works well in steady, supportive environments. Benefits from clear guidelines and positive encouragement to achieve targets.",
      strengths: [
        "Steady and dependable routine performance",
        "Maintains calm and balanced emotional well-being",
        "Collaborative presence free from competitive friction",
        "Satisfaction with current roles and duties"
      ],
      areasForAttention: [
        "Setting personal goals to encourage ongoing growth",
        "Building enthusiasm for new or challenging projects",
        "Ensuring deadlines are met consistently without extra pushing",
        "Exploring opportunities for personal skill development"
      ]
    },
    average: {
      shortMeaning: "Balanced drive. Works hard to achieve goals while maintaining healthy life balance.",
      detailedExplanation: `A moderate score in Achievement Motivation reflects a healthy, balanced drive. This person wants to do good work and reach important goals, but they also care about maintaining a healthy, stress-free life balance.

In daily tasks, they work dependably and take responsibility for their work. They set realistic targets and feel good about completing them without feeling driven by extreme ambition.

In social and team settings, they contribute reliably to shared goals. They support team success without needing to overshadow others or push beyond reasonable limits.

Overall, this score indicates a practical, steady approach to achievement—doing good work consistently while keeping stress levels under control.`,
      behaviouralCharacteristics: [
        "Works steadily toward personal and team goals",
        "Balances ambition with personal well-being",
        "Takes pride in good work without extreme pressure",
        "Reliable and consistent in completing tasks"
      ],
      practicalInterpretation: "Shows balanced motivation. Fulfills responsibilities reliably while maintaining healthy work-life boundaries.",
      strengths: [
        "Realistic goal setting and steady follow-through",
        "Balanced approach between work and personal life",
        "Good team player with steady productivity",
        "Resilient against burnout"
      ],
      areasForAttention: [
        "Periodically reviewing long-term goals for personal growth",
        "Pushing slightly out of comfort zone for special opportunities",
        "Maintaining momentum during complex long-term projects"
      ]
    }
  },

  // 3. Boldness (Bo)
  Bo: {
    code: "Bo",
    name: "Boldness",
    high: {
      shortMeaning: "Confident and assertive. Speaks up easily and feels comfortable in public or group settings.",
      detailedExplanation: `A high score in Boldness means the person is confident, socially courage, and comfortable speaking up. They do not feel shy in front of groups, strangers, or authority figures, and they express their views with confidence.

In everyday interactions, this person takes the initiative to start conversations, share opinions, and voice ideas. They handle public speaking or group discussions naturally and are not easily intimidated.

In team situations, their confidence helps them take charge during discussions or present ideas persuasively. However, they should be mindful to give quieter team members space to share their thoughts as well.

Key strengths include social confidence, clear communication, and leadership courage. Areas for attention include listening actively and avoiding coming across as overly assertive.`,
      behaviouralCharacteristics: [
        "Speaks up confidently in groups and meetings",
        "Comfortable taking the lead or presenting ideas to strangers",
        "Not easily intimidated by tough situations or authority",
        "Expresses thoughts directly and clearly"
      ],
      practicalInterpretation: "Great for roles requiring public speaking, networking, or active advocacy. Supports strong group communication.",
      strengths: [
        "High self-confidence in public settings",
        "Clear and direct communication style",
        "Ease in starting new connections and discussions",
        "Courage to address difficult topics directly"
      ],
      areasForAttention: [
        "Ensuring active listening so others feel heard",
        "Balancing assertiveness with diplomacy",
        "Allowing quieter team members time to express themselves",
        "Avoiding impulsive statements during heated debates"
      ]
    },
    low: {
      shortMeaning: "Quiet, reserved, and modest. Prefers listening and working behind the scenes.",
      detailedExplanation: `A low score in Boldness means the person is quiet, modest, and gentle. They prefer to listen and observe before speaking, and they may feel uncomfortable being the center of attention or speaking in large, unfamiliar groups.

In daily life, this person communicates in a calm, soft-spoken manner. They prefer one-on-one conversations or written updates over spontaneous public speeches.

In team settings, they bring a quiet, thoughtful presence. They think carefully before sharing opinions, which often makes their input well-considered and valuable when they do speak.

Key strengths include thoughtful listening, modesty, and careful reflection. Areas for attention involve building confidence to speak up in larger meetings when their ideas are needed.`,
      behaviouralCharacteristics: [
        "Prefers quiet, one-on-one or written communication",
        "May feel hesitant to speak up in large or unfamiliar groups",
        "Listens carefully before expressing an opinion",
        "Avoids seeking the spotlight or public attention"
      ],
      practicalInterpretation: "Works well in focused, quiet roles. Benefits from supportive team environments that encourage them to share their ideas.",
      strengths: [
        "Excellent listening skills and thoughtful reflection",
        "Modest, approachable, and respectful attitude",
        "Careful evaluation before speaking or acting",
        "Calm, non-threatening communication style"
      ],
      areasForAttention: [
        "Building confidence to speak up in group settings",
        "Sharing valuable ideas promptly without waiting to be asked",
        "Practicing self-advocacy in competitive situations",
        "Managing anxiety during public presentations"
      ]
    },
    average: {
      shortMeaning: "Balanced confidence. Speaks up when necessary while being a good listener.",
      detailedExplanation: `A moderate score in Boldness means the person has a balanced level of social confidence. They feel comfortable expressing their thoughts when needed, but they do not feel the need to dominate conversations.

In practical situations, this person can present ideas clearly in meetings without feeling overly self-conscious, while remaining receptive to others' viewpoints.

In group settings, they adjust their style based on the environment—speaking up when they have valuable input and listening attentively when others are presenting.

Overall, this score reflects a healthy, adaptable communication style—confident when required, respectful always.`,
      behaviouralCharacteristics: [
        "Speaks up comfortably when they have something meaningful to add",
        "Listens respectfully to other viewpoints",
        "Handles routine group discussions without undue hesitation",
        "Maintains polite, clear communication"
      ],
      practicalInterpretation: "Demonstrates balanced confidence. Communicates effectively in team environments while respecting group harmony.",
      strengths: [
        "Balanced mix of speaking and listening",
        "Respectful and effective team communication",
        "Comfortable in standard group discussions",
        "Adaptable social posture"
      ],
      areasForAttention: [
        "Stepping up boldly during high-stakes presentations",
        "Ensuring clear self-expression during conflict"
      ]
    }
  },

  // 4. Competition (Co)
  Co: {
    code: "Co",
    name: "Competition",
    high: {
      shortMeaning: "Competitive and driven to win. Energized by challenges, rank, and comparison.",
      detailedExplanation: `A high score in Competition means the person is naturally driven to excel and win. They are energized by challenges, performance rankings, and opportunities to test their skills against high standards or others.

In daily tasks, they set high expectations for themselves and push hard to achieve top results. They see obstacles as exciting challenges to overcome rather than reasons to slow down.

In group settings, their competitive spirit can push projects forward with high energy. However, they should make sure their focus on winning does not undermine team collaboration or cause unnecessary friction with colleagues.

Key strengths include high drive, determination, and focus on winning results. Areas for attention involve balancing competitive drive with teamwork and shared success.`,
      behaviouralCharacteristics: [
        "Energized by competitive goals and performance comparisons",
        "Strives to be among the top performers in what they do",
        "Views obstacles as exciting challenges to defeat",
        "Pushes hard to achieve winning outcomes"
      ],
      practicalInterpretation: "Thrives in sales, sports, or competitive target-driven roles. Benefits from clear performance rankings and recognition.",
      strengths: [
        "Strong drive to achieve winning results",
        "High energy and determination under pressure",
        "Pushes self and projects toward excellence",
        "Resilient motivation in challenging contests"
      ],
      areasForAttention: [
        "Ensuring competition builds team spirit rather than conflict",
        "Celebrating team wins as well as individual victories",
        "Avoiding frustration when outcomes are out of direct control",
        "Balancing winning focus with long-term relationships"
      ]
    },
    low: {
      shortMeaning: "Cooperative and non-competitive. Prefers working together over competing against others.",
      detailedExplanation: `A low score in Competition means the person values cooperation, harmony, and mutual support over rivalry or winning. They prefer working collaboratively toward shared goals rather than competing against peers.

In daily tasks, this person focuses on doing a good job for its own sake rather than trying to beat someone else's score. They feel more comfortable in supportive, non-threatening environments.

In team settings, they are a supportive team player who gladly shares credit, helps others succeed, and avoids creating competitive tension in the group.

Key strengths include strong team spirit, helpfulness, and creating a harmonious atmosphere. Areas for attention involve building inner drive during competitive market challenges.`,
      behaviouralCharacteristics: [
        "Prefers cooperative teamwork over individual contests",
        "Values harmony and mutual support above winning",
        "Focuses on overall task quality rather than personal rank",
        "Gladly shares credit and supports teammates"
      ],
      practicalInterpretation: "Excellent for collaborative, caregiving, or team-centric roles. Thrives in supportive, non-rivalrous work settings.",
      strengths: [
        "Fosters genuine team spirit and mutual trust",
        "Supportive, helpful, and non-threatening attitude",
        "Reduces friction and rivalry in group projects",
        "Focuses on collective success"
      ],
      areasForAttention: [
        "Building energy when operating in competitive markets",
        "Ensuring personal contributions are recognized",
        "Standing firm when defending team targets against outside pressure"
      ]
    },
    average: {
      shortMeaning: "Balanced competitive spirit. Enjoys healthy challenges while valuing team cooperation.",
      detailedExplanation: `A moderate score in Competition means the person enjoys a healthy challenge, but does not let competition damage working relationships. They like doing well and winning when appropriate, but they also care deeply about team unity.

In practical situations, this person responds positively to friendly targets and goals without turning every task into a personal contest.

In group settings, they can compete for good results while remaining a supportive, cooperative colleague.

Overall, this score reflects a healthy balance—motivated to do well while maintaining great teamwork.`,
      behaviouralCharacteristics: [
        "Enjoys healthy targets without creating tension",
        "Balances personal drive with genuine team support",
        "Appreciates recognition while valuing collaboration",
        "Handles win/lose outcomes gracefully"
      ],
      practicalInterpretation: "Demonstrates balanced competitiveness. Driven to perform well while maintaining supportive working relationships.",
      strengths: [
        "Healthy motivation toward goals",
        "Good balance between individual drive and teamwork",
        "Positive attitude toward constructive challenges",
        "Fair and cooperative mindset"
      ],
      areasForAttention: [
        "Knowing when to push harder for competitive victory",
        "Maintaining energy when goals feel demanding"
      ]
    }
  },

  // 5. Enthusiasm (En)
  En: {
    code: "En",
    name: "Enthusiasm",
    high: {
      shortMeaning: "Enthusiastic, energetic, and expressive. Brings cheerful vitality to interactions.",
      detailedExplanation: `A high score in Enthusiasm means the person is lively, expressive, and full of positive energy. They naturally project warmth, optimism, and cheerfulness in their daily interactions.

In daily life, this person approaches activities with spirit and excitement. They express feelings openly and easily lift the mood of those around them with their upbeat attitude.

In team and social settings, their positive energy makes them engaging and popular. They build connections quickly and can motivate group members with their optimistic outlook.

Key strengths include high positive energy, engaging social warmth, and morale-building. Areas for attention include staying focused on quiet, detailed tasks when excitement fades.`,
      behaviouralCharacteristics: [
        "Expresses thoughts and emotions with lively energy",
        "Lifts team morale with a positive, upbeat outlook",
        "Enjoys lively social interactions and events",
        "Communicates with warmth and natural enthusiasm"
      ],
      practicalInterpretation: "Great for morale-building, customer-facing, or team engagement roles. Brings vibrant energy to group settings.",
      strengths: [
        "High positive energy and social warmth",
        "Lifts group enthusiasm and team spirit",
        "Easy to connect with and talk to",
        "Optimistic attitude toward new initiatives"
      ],
      areasForAttention: [
        "Maintaining focus on quiet, repetitive detail work",
        "Balancing enthusiastic ideas with practical follow-through",
        "Ensuring quiet moments are respected during serious discussions"
      ]
    },
    low: {
      shortMeaning: "Serious, quiet, and reserved. Keeps emotions controlled and stays calm.",
      detailedExplanation: `A low score in Enthusiasm means the person is quiet, serious, and emotionally controlled. They tend to be calm and soft-spoken, keeping their emotions inside rather than expressing them loudly.

In daily activities, this person approaches work with a serious, thoughtful mindset. They are not easily swayed by hype or excitement, preferring to analyze facts calmly and quietly.

In social settings, they bring a steady, composed presence. They prefer quiet, meaningful conversations over loud, high-energy gatherings.

Key strengths include emotional composure, serious focus, and quiet reliability. Areas for attention involve showing warm enthusiasm so others do not mistake their quiet nature for disinterest.`,
      behaviouralCharacteristics: [
        "Keeps emotions calm, steady, and private",
        "Approaches tasks with a serious, thoughtful attitude",
        "Prefers quiet, calm work environments",
        "Not easily carried away by sudden excitement"
      ],
      practicalInterpretation: "Works well in quiet, analytical, or serious environments. Provides steady, calm focus.",
      strengths: [
        "Calm, steady emotional baseline",
        "Serious focus on analytical tasks",
        "Not easily distracted by social chatter",
        "Quiet reliability under routine conditions"
      ],
      areasForAttention: [
        "Expressing positive feedback so others feel encouraged",
        "Showing warmth in social settings to build quick rapport",
        "Engaging actively in group celebration events"
      ]
    },
    average: {
      shortMeaning: "Balanced enthusiasm. Cheerful and engaging when appropriate, quiet when focused.",
      detailedExplanation: `A moderate score in Enthusiasm means the person shows a pleasant, balanced mood. They can be warm and lively when celebrating or socializing, but they can also sit quietly and focus when serious work needs to be done.

In daily life, this person shows positive energy without being overly loud. They enjoy good company and team activities while remaining grounded and practical.

In team settings, they contribute to a positive atmosphere in a natural, balanced way.

Overall, this score reflects a flexible, pleasant emotional style—cheerful when interacting, steady when working.`,
      behaviouralCharacteristics: [
        "Shows warm, pleasant energy in daily interactions",
        "Focuses quietly when serious work is required",
        "Participates comfortably in team social events",
        "Maintains a stable, agreeable mood"
      ],
      practicalInterpretation: "Demonstrates balanced enthusiasm. Pleasant to work with while maintaining quiet focus when needed.",
      strengths: [
        "Balanced, agreeable personality",
        "Good mix of friendliness and quiet focus",
        "Stable emotional baseline",
        "Adaptable to different social settings"
      ],
      areasForAttention: [
        "Sharing extra enthusiasm during team motivation drives",
        "Communicating positive energy clearly when leading others"
      ]
    }
  },

  // 6. General Ability (Ga)
  Ga: {
    code: "Ga",
    name: "General Ability",
    high: {
      shortMeaning: "Quick learner and sharp thinker. Grasps new concepts fast and solves problems easily.",
      detailedExplanation: `A high score in General Ability means the person learns quickly, thinks logically, and grasps new concepts easily. They are good at connecting different pieces of information to solve problems efficiently.

In daily work, this person understands complex instructions fast. They absorb new information quickly, figure out how systems work, and find smart ways to handle difficult tasks.

In problem-solving situations, they analyze options clearly and make logical decisions based on facts and common sense.

Key strengths include fast learning, sharp problem-solving, and logical thinking. Areas for attention include staying patient when explaining things to others who need more time to learn.`,
      behaviouralCharacteristics: [
        "Learns new tools, procedures, and concepts quickly",
        "Understands complex problems and finds logical solutions",
        "Connects facts quickly to make smart decisions",
        "Enjoys intellectually stimulating tasks"
      ],
      practicalInterpretation: "Excel in roles requiring fast learning, analytical thinking, and complex problem-solving. Thrives with challenging tasks.",
      strengths: [
        "Fast learning speed and comprehension",
        "Sharp analytical and logical problem-solving",
        "Good decision-making based on facts",
        "Adaptable mental agility"
      ],
      areasForAttention: [
        "Explaining complex ideas in simple steps for others",
        "Staying patient with slower learning curves in teams",
        "Avoiding boredom during routine, repetitive tasks"
      ]
    },
    low: {
      shortMeaning: "Practical and hands-on. Prefers simple, step-by-step learning and concrete examples.",
      detailedExplanation: `A low score in General Ability means the person learns best through practical, hands-on experience and clear, step-by-step instructions. They prefer concrete, real-world examples over abstract theory.

In daily responsibilities, this person performs well when tasks are clearly structured and demonstrated practically. They prefer straightforward methods that have been proven to work.

In learning situations, they benefit from clear guidance, visual demonstrations, and time to practice until they feel confident.

Key strengths include practical execution, hands-on focus, and down-to-earth common sense. Areas for attention involve taking extra time when mastering highly complex or technical new systems.`,
      behaviouralCharacteristics: [
        "Learns best through hands-on practice and clear examples",
        "Prefers straightforward, step-by-step instructions",
        "Focuses on practical, real-world tasks",
        "Takes a methodical pace when learning new complex tools"
      ],
      practicalInterpretation: "Works best with clear, practical training and step-by-step guidance. Excel in hands-on, routine execution.",
      strengths: [
        "Practical common sense and real-world focus",
        "Methodical follow-through on taught procedures",
        "Grounded, down-to-earth working style",
        "Reliable execution of clear guidelines"
      ],
      areasForAttention: [
        "Asking for clarification early when instructions feel complex",
        "Breaking new technical information into smaller steps",
        "Building confidence with new software or abstract tools"
      ]
    },
    average: {
      shortMeaning: "Practical learning capacity. Solves daily problems effectively with standard experience.",
      detailedExplanation: `A moderate score in General Ability means the person has good, practical problem-solving skills. They learn new tasks at a normal, steady speed and handle daily challenges with sound common sense.

In practical work, they pick up routine procedures easily and apply past experience to solve standard problems effectively.

In team settings, they contribute practical solutions and follow guidelines reliably.

Overall, this score reflects solid, dependable learning and problem-solving ability for everyday responsibilities.`,
      behaviouralCharacteristics: [
        "Learns standard procedures at a steady, reliable speed",
        "Solves daily workplace problems using practical experience",
        "Applies common sense to routine challenges",
        "Follows instructions accurately"
      ],
      practicalInterpretation: "Demonstrates practical problem-solving. Handles standard job requirements and routine learning dependably.",
      strengths: [
        "Solid practical problem-solving ability",
        "Steady learning speed for routine roles",
        "Good real-world common sense",
        "Dependable execution of standard tasks"
      ],
      areasForAttention: [
        "Seeking extra training when major new systems are introduced",
        "Allowing adequate time to master highly complex concepts"
      ]
    }
  },

  // 7. Guilt Proneness (Gp)
  Gp: {
    code: "Gp",
    name: "Guilt Proneness",
    high: {
      shortMeaning: "Conscientious and self-critical. Cares deeply about doing the right thing and worries about mistakes.",
      detailedExplanation: `A high score in Guilt Proneness means the person is very conscientious, dutiful, and self-aware. They care deeply about doing high-quality work and feel strong personal responsibility if something goes wrong.

In daily tasks, this person double-checks their work carefully to avoid errors. They take duty seriously and hold themselves to high ethical and personal standards.

However, because they care so much, they may worry excessively about minor mistakes or feel overly responsible when things outside their control go wrong.

Key strengths include high conscientiousness, careful attention to duty, and strong ethics. Areas for attention include learning to let go of minor past mistakes and being gentler with themselves.`,
      behaviouralCharacteristics: [
        "Takes duties and responsibilities very seriously",
        "Double-checks work carefully to prevent errors",
        "Feels deep regret when mistakes happen",
        "Holds self to strict personal and ethical standards"
      ],
      practicalInterpretation: "High conscientiousness and careful quality control. Benefits from supportive feedback that reassures them when work is well done.",
      strengths: [
        "Exceptional conscientiousness and duty",
        "Careful attention to quality and accuracy",
        "High personal integrity and honesty",
        "Strong sense of accountability"
      ],
      areasForAttention: [
        "Avoiding excessive self-criticism over minor errors",
        "Learning to forgive oneself and move forward after setbacks",
        "Distinguishing personal responsibility from external factors",
        "Building confidence against perfectionist worries"
      ]
    },
    low: {
      shortMeaning: "Confident and resilient. Does not dwell on past mistakes or criticism.",
      detailedExplanation: `A low score in Guilt Proneness means the person is confident, self-assured, and emotionally resilient. They do not spend time worrying about past mistakes or feeling overly guilty about setbacks.

In daily work, this person moves forward quickly when problems occur. They view mistakes as lessons to learn from rather than reasons to feel bad or self-critical.

In team interactions, they handle criticism calmly and stay focused on solutions rather than taking things personally.

Key strengths include emotional resilience, confidence under pressure, and fast recovery from setbacks. Areas for attention include ensuring they pause to reflect deeply on mistakes so they are not repeated.`,
      behaviouralCharacteristics: [
        "Recovers quickly from setbacks without self-doubt",
        "Does not dwell on past errors or feel overly self-critical",
        "Handles feedback and criticism with a calm, thick skin",
        "Stays confident under pressure"
      ],
      practicalInterpretation: "Resilient and self-assured under pressure. Works well in high-stress roles where quick recovery from setbacks is needed.",
      strengths: [
        "High emotional resilience and confidence",
        "Fast bounce-back from criticism or failure",
        "Unshaken self-belief in tough situations",
        "Focuses on practical solutions rather than worry"
      ],
      areasForAttention: [
        "Pausing to reflect deeply on mistakes to prevent repeating them",
        "Showing empathy when others feel bad about errors",
        "Ensuring accountability is clearly communicated to team members"
      ]
    },
    average: {
      shortMeaning: "Balanced self-reflection. Acknowledges mistakes responsibly without excessive worry.",
      detailedExplanation: `A moderate score in Guilt Proneness reflects a healthy, balanced sense of responsibility. This person acknowledges their mistakes honestly, takes steps to correct them, and then moves on constructively.

In practical work, they double-check important tasks without becoming overly perfectionist or anxious.

In social and team settings, they take fair responsibility for their share of work while maintaining good confidence.

Overall, this score shows a healthy, realistic attitude toward responsibility—conscientious without unnecessary worry.`,
      behaviouralCharacteristics: [
        "Takes fair responsibility for mistakes and corrects them",
        "Maintains healthy confidence while staying conscientious",
        "Balances careful work with practical progress",
        "Accepts constructive feedback productively"
      ],
      practicalInterpretation: "Demonstrates balanced accountability. Takes responsibility for work quality without unnecessary self-criticism.",
      strengths: [
        "Healthy, balanced sense of duty",
        "Realistic self-assessment and accountability",
        "Good balance between quality care and speed",
        "Constructive response to feedback"
      ],
      areasForAttention: [
        "Maintaining steady self-reassurance during stressful projects",
        "Continuing to learn positively from unexpected outcomes"
      ]
    }
  },

  // 8. Imagination (Im)
  Im: {
    code: "Im",
    name: "Imagination",
    high: {
      shortMeaning: "Creative, imaginative, and full of fresh ideas. Likes thinking outside the box.",
      detailedExplanation: `A high score in Imagination means the person is creative, inventive, and full of original ideas. They enjoy visualizing new possibilities, exploring novel concepts, and thinking beyond standard routines.

In daily life, this person often comes up with creative solutions to problems. They enjoy brainstorming, artistic expression, and exploring theoretical concepts that spark curiosity.

In team settings, their imaginative thinking brings fresh perspectives and creative energy to projects. However, they should ensure their ideas stay grounded in practical reality so they can be implemented successfully.

Key strengths include creative problem-solving, original thinking, and innovation. Areas for attention involve staying focused on practical execution and daily details.`,
      behaviouralCharacteristics: [
        "Generates creative, original ideas easily",
        "Enjoys brainstorming and thinking outside the box",
        "Envisions new possibilities and future trends",
        "Drawn to creative, artistic, or innovative concepts"
      ],
      practicalInterpretation: "Excellent for creative, design, strategy, or innovation roles. Benefits from pairing with practical executors to bring ideas to life.",
      strengths: [
        "Rich imagination and creative vision",
        "Original problem-solving perspective",
        "Openness to novel concepts and methods",
        "Inspires fresh thinking in groups"
      ],
      areasForAttention: [
        "Ensuring creative ideas are practical and realistic",
        "Staying focused on routine daily execution details",
        "Finishing current projects before jumping to new ideas"
      ]
    },
    low: {
      shortMeaning: "Practical, realistic, and down-to-earth. Focuses on concrete facts and real-world details.",
      detailedExplanation: `A low score in Imagination means the person is realistic, practical, and grounded in concrete facts. They focus on what is real and immediate rather than daydreaming or exploring abstract theories.

In daily work, this person relies on proven facts, clear data, and real-world experience. They prefer straightforward solutions that are easy to execute and produce immediate, tangible results.

In team settings, they bring a grounding influence. They ask practical questions like "How will this work in real life?" and ensure plans stay realistic and manageable.

Key strengths include practical realism, attention to concrete facts, and down-to-earth execution. Areas for attention include keeping an open mind toward new or unusual ideas.`,
      behaviouralCharacteristics: [
        "Focuses on practical facts, data, and immediate reality",
        "Prefers concrete, proven solutions over abstract theories",
        "Grounded, down-to-earth communication style",
        "Values clear, tangible results"
      ],
      practicalInterpretation: "Works great in practical, detail-oriented, and execution roles. Keeps projects grounded in real-world facts.",
      strengths: [
        "Strong practical realism and common sense",
        "Focuses on concrete, actionable details",
        "Keeps plans realistic and achievable",
        "Reliable execution of real-world tasks"
      ],
      areasForAttention: [
        "Giving innovative or unusual ideas a fair chance",
        "Developing comfort with abstract or long-term visioning",
        "Encouraging creative brainstorming in team discussions"
      ]
    },
    average: {
      shortMeaning: "Balanced creativity. Combines original ideas with practical common sense.",
      detailedExplanation: `A moderate score in Imagination means the person balances creative thinking with practical common sense. They can come up with fresh ideas when needed, but they always check if those ideas are realistic and doable.

In practical situations, this person uses creativity to solve everyday problems without losing touch with real-world requirements.

In team settings, they bridge the gap between big-picture dreamers and practical executors, helping turn good ideas into practical plans.

Overall, this score reflects a well-rounded mindset—imaginative enough to innovate, grounded enough to execute.`,
      behaviouralCharacteristics: [
        "Balances fresh ideas with practical common sense",
        "Appreciates creativity while checking realistic feasibility",
        "Solves problems using a mix of logic and original thinking",
        "Enjoys practical innovation"
      ],
      practicalInterpretation: "Demonstrates balanced creativity. Capable of original thinking while keeping work grounded in real-world execution.",
      strengths: [
        "Practical and realistic creativity",
        "Good balance between ideas and implementation",
        "Versatile problem-solving capability",
        "Grounded innovation"
      ],
      areasForAttention: [
        "Allocating dedicated time for creative brainstorming when stuck",
        "Encouraging new ideas during group problem-solving sessions"
      ]
    }
  },

  // 9. Innovation (In)
  In: {
    code: "In",
    name: "Innovation",
    high: {
      shortMeaning: "Open-minded and change-oriented. Enjoys trying new tools, modern ideas, and fresh methods.",
      detailedExplanation: `A high score in Innovation means the person loves trying new ideas, modern tools, and innovative methods. They naturally question old ways of doing things and look for smarter, updated approaches.

In daily tasks, this person gets excited by modern technology, process improvements, and fresh concepts. They dislike repetitive, outdated routines and prefer environments that encourage continuous improvement.

In team settings, they act as a catalyst for growth and modernization. They encourage colleagues to adopt better tools and break away from inefficient habits.

Key strengths include openness to change, forward-thinking mindset, and enthusiasm for modern tools. Areas for attention include respecting traditional methods that are already working well.`,
      behaviouralCharacteristics: [
        "Enjoys trying new tools, methods, and modern approaches",
        "Questions old, inefficient habits and routines",
        "Excited by process improvements and modernization",
        "Open-minded toward new ideas and change"
      ],
      practicalInterpretation: "Ideal for innovation, digital transformation, or process improvement roles. Drives positive change and growth.",
      strengths: [
        "Forward-thinking and modern mindset",
        "High enthusiasm for process improvement",
        "Drives positive change in team operations",
        "Adaptable to new technologies and concepts"
      ],
      areasForAttention: [
        "Respecting proven traditional methods that work reliably",
        "Ensuring changes are implemented smoothly without rushing",
        "Helping team members transition comfortably to new systems"
      ]
    },
    low: {
      shortMeaning: "Traditional and conservative. Values proven, time-tested methods and operational stability.",
      detailedExplanation: `A low score in Innovation means the person respects tradition, established methods, and proven ways of working. They believe that if a system is working well, there is no need to change it hastily.

In daily tasks, this person prefers time-tested procedures that offer predictable, high-quality results. They are cautious about adopting unproven new tools before they are fully tested.

In team settings, they provide a protective, stabilizing influence. They prevent unnecessary disruptions and safeguard core operational standards.

Key strengths include respect for proven methods, procedural stability, and thorough caution. Areas for attention involve keeping an open mind toward modern tools that can save time and effort.`,
      behaviouralCharacteristics: [
        "Prefers time-tested, proven methods and guidelines",
        "Cautious about adopting new, unproven systems",
        "Values tradition, stability, and operational continuity",
        "Prefers gradual, well-tested improvements over sudden changes"
      ],
      practicalInterpretation: "Works well in roles requiring high procedural compliance, safety standards, or traditional quality control.",
      strengths: [
        "Strong preservation of proven quality standards",
        "Prevents hasty, disruptive changes in workflows",
        "High loyalty to established organizational methods",
        "Dependable operational continuity"
      ],
      areasForAttention: [
        "Exploring modern tools that can improve personal productivity",
        "Reducing hesitation when updated systems are introduced",
        "Openly testing new methods alongside traditional ones"
      ]
    },
    average: {
      shortMeaning: "Balanced attitude toward innovation. Accepts modern improvements while valuing proven methods.",
      detailedExplanation: `A moderate score in Innovation reflects a practical, balanced attitude toward change. This person is happy to adopt modern methods when they clearly improve results, but they also value established methods that work well.

In daily work, they evaluate new ideas carefully—adopting useful improvements while keeping proven workflows intact.

In team settings, they support gradual, sensible progress without pushing for chaotic or unnecessary changes.

Overall, this score indicates a sensible, balanced approach—progressive yet practical.`,
      behaviouralCharacteristics: [
        "Adopts useful new tools after practical evaluation",
        "Respects proven traditional methods that work well",
        "Balances steady stability with modern progress",
        "Supports sensible, well-planned improvements"
      ],
      practicalInterpretation: "Demonstrates balanced innovation. Welcomes practical improvements while maintaining operational stability.",
      strengths: [
        "Sensible, realistic approach to modernization",
        "Good balance between tradition and new ideas",
        "Smooth adaptation to practical process upgrades",
        "Grounded judgment on new systems"
      ],
      areasForAttention: [
        "Actively looking for small ways to improve daily efficiency",
        "Encouraging constructive suggestions in team discussions"
      ]
    }
  },

  // 10. Leadership (Ld)
  Ld: {
    code: "Ld",
    name: "Leadership",
    high: {
      shortMeaning: "Natural leader and initiative-taker. Takes charge comfortably and guides teams.",
      detailedExplanation: `A high score in Leadership means the person naturally takes initiative, organizes direction, and guides others. They feel comfortable stepping forward to lead teams, make decisions, and take responsibility for outcomes.

In daily situations, this person naturally organizes tasks, sets clear directions, and motivates others to reach goals. They do not wait to be told what to do; instead, they proactively take charge of projects.

In team settings, their confident leadership helps unify group efforts. However, they should make sure to invite shared input and empower others to lead as well.

Key strengths include strong initiative, clear direction, and decision-making confidence. Areas for attention involve practicing supportive delegation and encouraging collaborative leadership.`,
      behaviouralCharacteristics: [
        "Steps forward naturally to guide and lead teams",
        "Takes proactive initiative to organize tasks and goals",
        "Comfortable making decisions and taking responsibility",
        "Motivates and directs team efforts effectively"
      ],
      practicalInterpretation: "Well-suited for supervisory, management, or project leadership roles. Drives team direction and accountability.",
      strengths: [
        "Strong initiative and natural leadership presence",
        "Clear goal setting and task direction",
        "Confidence in decision-making and accountability",
        "Unifies group effort toward shared targets"
      ],
      areasForAttention: [
        "Delegating tasks effectively to develop team capability",
        "Encouraging team members to share leadership responsibilities",
        "Ensuring collaborative discussion before finalizing big decisions"
      ]
    },
    low: {
      shortMeaning: "Prefers supporting and following. Happy working as an active team member without leading.",
      detailedExplanation: `A low score in Leadership means the person prefers working as a supportive, cooperative team member rather than taking charge or managing others. They are happiest when working under clear guidance.

In daily tasks, this person carries out their responsibilities dependably without needing to control group direction. They focus on executing assigned work well.

In team settings, they are a valuable, unselfish contributor who supports leadership and collaborates smoothly with peers without seeking authority.

Key strengths include strong team support, cooperative follow-through, and low ego in group work. Areas for attention include taking initiative on small tasks when leadership is absent.`,
      behaviouralCharacteristics: [
        "Prefers executing tasks as a supportive team member",
        "Happy working under clear leadership and guidance",
        "Focuses on completing assigned work dependably",
        "Avoids competing for control or management roles"
      ],
      practicalInterpretation: "Works well in technical, specialist, or supportive team roles. Reliable team player who executes plans dependably.",
      strengths: [
        "Excellent team player and cooperative follower",
        "Reliable execution of assigned duties",
        "Low ego and strong group harmony",
        "Supportive of established team leadership"
      ],
      areasForAttention: [
        "Taking self-directed initiative when guidance is temporarily unavailable",
        "Building confidence to step up during unexpected team emergencies",
        "Expressing personal opinions on project direction"
      ]
    },
    average: {
      shortMeaning: "Flexible leadership capacity. Can lead when asked, but equally happy as a team contributor.",
      detailedExplanation: `A moderate score in Leadership means the person is versatile. They can step up and lead a project when required, but they are equally comfortable working as an active, supportive team member under someone else's guidance.

In practical work, they take ownership of their responsibilities and can guide small tasks smoothly without demanding constant authority.

In team settings, they adapt easily—leading when necessary and supporting others when someone else is taking charge.

Overall, this score reflects flexible, balanced team capability—ready to lead or follow based on what the situation needs.`,
      behaviouralCharacteristics: [
        "Leads comfortably when asked or needed",
        "Works smoothly as a supportive team member under others",
        "Takes ownership of assigned project areas",
        "Maintains good team cooperation"
      ],
      practicalInterpretation: "Demonstrates flexible leadership. Adaptable to both coordination roles and supportive team positions.",
      strengths: [
        "Versatile team presence (can lead or support)",
        "Balanced attitude toward authority and management",
        "Good collaboration with both leaders and peers",
        "Practical task ownership"
      ],
      areasForAttention: [
        "Stepping up boldly when leadership gaps occur",
        "Developing specialized leadership skills for future advancement"
      ]
    }
  },

  // 11. Maturity (Ma)
  Ma: {
    code: "Ma",
    name: "Maturity",
    high: {
      shortMeaning: "Emotionally stable, calm, and resilient. Handles pressure and frustration with composure.",
      detailedExplanation: `A high score in Maturity means the person is emotionally stable, calm, and self-controlled. They handle stress, deadlines, and unexpected problems with poise and patience.

In daily life, this person does not react impulsively when things go wrong. They keep their temper under control, process frustrations calmly, and stay focused on finding solutions.

In social and team settings, their calm presence reassures others during tense situations. They handle feedback productively and maintain good professional relationships.

Key strengths include emotional stability, stress tolerance, and calm composure. Areas for attention involve making sure they express genuine feelings when appropriate rather than keeping everything bottle up inside.`,
      behaviouralCharacteristics: [
        "Stays calm and composed under heavy pressure or stress",
        "Handles frustration, setbacks, and delays with patience",
        "Controls emotional reactions and avoids impulsive outbursts",
        "Maintains a steady, reassuring presence in crisis situations"
      ],
      practicalInterpretation: "Excellent for high-pressure, crisis-handling, or stressful environments. Brings strong emotional stability to teams.",
      strengths: [
        "High emotional stability and resilience",
        "Calm problem-solving posture under stress",
        "Patience and self-control in challenging situations",
        "Reassuring influence on colleagues during pressure"
      ],
      areasForAttention: [
        "Sharing feelings openly when constructive discussion is needed",
        "Ensuring high emotional control is not perceived as distant or unfeeling"
      ]
    },
    low: {
      shortMeaning: "Emotionally sensitive and reactive. Easily affected by stress, pressure, or frustration.",
      detailedExplanation: `A low score in Maturity means the person is emotionally sensitive and reacts strongly to stress, pressure, or unexpected setbacks. They feel emotions deeply and may experience mood changes when facing difficult challenges.

In daily activities, sudden problems, heavy workloads, or criticism can cause frustration or anxiety. They may find it difficult to hide their stress when things do not go as planned.

In team settings, their emotional sensitivity means they care deeply about outcomes, but they may need supportive encouragement during high-pressure periods to stay calm.

Key strengths include deep emotional awareness and care for outcomes. Areas for attention involve building stress-coping techniques to maintain steady composure under pressure.`,
      behaviouralCharacteristics: [
        "Reacts strongly to stress, pressure, or sudden changes",
        "May experience mood shifts when facing frustration or delays",
        "Feels emotions deeply and expresses them openly",
        "Requires reassurance and support during high-stress cycles"
      ],
      practicalInterpretation: "Works best in supportive, low-conflict environments. Benefits from clear stress-pacing techniques and encouragement.",
      strengths: [
        "Deep emotional awareness and genuine expression",
        "Cares deeply about outcomes and personal relationships",
        "Sensitive to emotional atmosphere in teams",
        "Authentic in sharing feelings"
      ],
      areasForAttention: [
        "Developing calm stress-management habits for high-pressure days",
        "Building emotional resilience against unexpected delays",
        "Pausing before reacting emotionally to constructive feedback",
        "Maintaining steady focus during heavy workload periods"
      ]
    },
    average: {
      shortMeaning: "Balanced emotional stability. Handles standard daily stress with good self-control.",
      detailedExplanation: `A moderate score in Maturity reflects healthy emotional stability. This person handles routine workplace stress, minor delays, and daily pressure with good composure.

In practical situations, they may feel brief frustration when major problems occur, but they recover quickly and return to calm problem-solving.

In team interactions, they maintain good emotional balance, cooperating politely and handling daily challenges constructively.

Overall, this score indicates a healthy, normal emotional baseline—capable of managing standard daily stress effectively.`,
      behaviouralCharacteristics: [
        "Handles standard daily stress with good emotional control",
        "Recovers quickly from minor workplace frustrations",
        "Maintains agreeable, steady team interactions",
        "Processes feedback constructively"
      ],
      practicalInterpretation: "Demonstrates healthy emotional stability. Manages routine workplace stress and teamwork dependably.",
      strengths: [
        "Healthy emotional balance and self-control",
        "Steady coping capacity for standard challenges",
        "Good personal composure in daily operations",
        "Constructive social relationships"
      ],
      areasForAttention: [
        "Practicing extra self-care during unusually heavy stress cycles",
        "Building resilience techniques for long-term pressure"
      ]
    }
  },

  // 12. Mental Health (Mh)
  Mh: {
    code: "Mh",
    name: "Mental Health",
    high: {
      shortMeaning: "Strong psychological well-being, positive outlook, and high coping capacity.",
      detailedExplanation: `A high score in Mental Health indicates strong psychological well-being, a positive outlook, and healthy coping mechanisms for life's challenges. This score suggests the individual experiences emotional balance and handles daily life with energy and optimism.

In daily activities, they maintain a positive mindset and handle routine challenges with psychological resilience. They feel confident in their ability to navigate difficulties and maintain healthy self-esteem.

In personal and team interactions, their positive well-being creates a supportive, encouraging atmosphere. They build constructive relationships and maintain a hopeful, constructive attitude.

Key strengths include psychological resilience, emotional well-being, and a positive mindset. Areas for attention involve maintaining these healthy self-care habits during demanding life phases.`,
      behaviouralCharacteristics: [
        "Maintains a positive, constructive mindset",
        "Demonstrates healthy coping capacity for life challenges",
        "Feels confident and emotionally grounded in daily tasks",
        "Builds supportive, healthy personal connections"
      ],
      practicalInterpretation: "Reflects strong psychological well-being and coping resilience. Supports high performance in demanding roles.",
      strengths: [
        "Strong psychological resilience and coping ability",
        "Positive mindset and healthy self-esteem",
        "Emotional balance in daily activities",
        "Constructive perspective on challenges"
      ],
      areasForAttention: [
        "Continuing regular self-care practices to sustain long-term well-being",
        "Supporting colleagues who may be experiencing temporary stress"
      ]
    },
    low: {
      shortMeaning: "May experience temporary stress or emotional strain; benefits from supportive routines and self-care.",
      detailedExplanation: `A low score in Mental Health suggests the individual may currently be experiencing heightened stress, worry, or emotional strain. This non-diagnostic score reflects how a person is feeling and coping with current life demands.

In daily responsibilities, current stress levels may affect energy, concentration, or mood. The individual may feel overwhelmed by heavy workloads or personal pressures and benefit from structured support and self-care.

In social and workplace settings, providing a supportive, understanding environment helps them manage stress effectively. Encouragement, clear priorities, and balanced workloads can make a significant positive difference.

Key strengths include emotional sensitivity and awareness of personal limits. Areas for attention involve practicing gentle self-care, establishing supportive daily routines, and seeking guidance when feeling overwhelmed.`,
      behaviouralCharacteristics: [
        "May show signs of heightened stress or worry under pressure",
        "Energy levels may fluctuate depending on daily workload",
        "Benefits from clear structure, supportive feedback, and encouragement",
        "May feel overwhelmed during high-demand or ambiguous periods"
      ],
      practicalInterpretation: "Suggests current emotional strain or stress. Best supported by manageable workloads, clear priorities, and positive encouragement.",
      strengths: [
        "Awareness of personal limits and stress points",
        "Sensitivity to emotional environments",
        "Receptive to supportive guidance and clear structure"
      ],
      areasForAttention: [
        "Establishing calm, restorative daily self-care routines",
        "Breaking large tasks into small, manageable steps to reduce worry",
        "Seeking supportive advice or professional guidance when stress persists",
        "Maintaining regular sleep, exercise, and relaxation habits"
      ]
    },
    average: {
      shortMeaning: "Balanced emotional well-being. Coping normally with everyday life demands.",
      detailedExplanation: `A moderate score in Mental Health indicates standard emotional well-being and normal coping capacity. The individual manages everyday life stresses effectively, experiencing typical ups and downs with reasonable balance.

In practical tasks, they maintain steady focus and handle routine responsibilities without experiencing overwhelming worry or stress.

In interpersonal interactions, they relate comfortably to others and maintain healthy, balanced working relationships.

Overall, this score reflects a healthy, typical psychological baseline—coping dependably with standard daily demands.`,
      behaviouralCharacteristics: [
        "Handles typical daily life stress with reasonable balance",
        "Maintains a steady, realistic mindset",
        "Copes dependably with standard work responsibilities",
        "Relates comfortably to peers and family"
      ],
      practicalInterpretation: "Demonstrates standard emotional well-being. Manages daily responsibilities and life stress dependably.",
      strengths: [
        "Standard psychological resilience",
        "Realistic and balanced perspective on daily challenges",
        "Healthy coping capacity for routine demands",
        "Stable emotional foundation"
      ],
      areasForAttention: [
        "Maintaining active wellness habits during high-workload periods",
        "Ensuring healthy work-life balance"
      ]
    }
  },

  // 13. Morality (Mo)
  Mo: {
    code: "Mo",
    name: "Morality",
    high: {
      shortMeaning: "High ethical standards, rule-abiding, and honest. Values duty and moral principles.",
      detailedExplanation: `A high score in Morality means the person has a strong inner moral compass, values honesty, and strictly follows rules and ethical principles. They believe in doing things the right way, even when no one is watching.

In daily responsibilities, this person respects policies, guidelines, and commitments. They take promises seriously and hold themselves to high ethical standards in all tasks.

In team and professional settings, their strong ethics build deep trust. They protect quality, ensure compliance, and act with complete integrity.

Key strengths include high ethical integrity, reliability, and rule compliance. Areas for attention involve allowing reasonable flexibility when strict rules conflict with practical common sense.`,
      behaviouralCharacteristics: [
        "Follows rules, regulations, and ethical standards strictly",
        "Takes promises and commitments very seriously",
        "Acts with high honesty and integrity in all tasks",
        "Values duty, fairness, and doing the right thing"
      ],
      practicalInterpretation: "Excellent for compliance, audit, financial, or quality assurance roles. Ensures complete ethical reliability.",
      strengths: [
        "Exceptional ethical integrity and honesty",
        "Strict adherence to rules and organizational policies",
        "High personal duty and accountability",
        "Builds deep trust in professional relationships"
      ],
      areasForAttention: [
        "Allowing reasonable flexibility when strict rules cause delay",
        "Balancing rule enforcement with practical compassion",
        "Avoiding frustration when others take a more casual approach"
      ]
    },
    low: {
      shortMeaning: "Flexible with rules and pragmatic. Focuses on practical shortcuts to get results.",
      detailedExplanation: `A low score in Morality means the person views rules as flexible guidelines rather than strict commands. They focus on practical results and shortcuts to get things done efficiently.

In daily tasks, this person is outcome-focused. If a formal rule seems slow or impractical, they may bypass it to achieve the goal faster.

In team settings, their flexible mindset can help bypass red tape and speed up action. However, management must ensure their actions stay strictly within legal and ethical boundaries.

Key strengths include pragmatic problem-solving, speed of action, and bypassing bureaucracy. Areas for attention involve ensuring compliance with mandatory rules and safety standards.`,
      behaviouralCharacteristics: [
        "Views rules as flexible guidelines rather than strict commands",
        "Focuses on quick, practical results over formal procedures",
        "Willing to take shortcuts to bypass red tape",
        "Pragmatic approach to getting things done"
      ],
      practicalInterpretation: "Outcome-driven and pragmatic. Benefits from clear compliance boundaries to ensure actions stay within policy.",
      strengths: [
        "Pragmatic problem-solving speed",
        "Cuts through unnecessary bureaucracy",
        "High focus on practical results",
        "Flexible attitude toward task methods"
      ],
      areasForAttention: [
        "Ensuring full compliance with mandatory safety and legal rules",
        "Understanding the importance of formal procedures for quality control",
        "Building trust by keeping formal commitments strictly"
      ]
    },
    average: {
      shortMeaning: "Balanced ethical standards. Respects rules while remaining practical and sensible.",
      detailedExplanation: `A moderate score in Morality reflects a sensible, balanced attitude toward rules and ethics. This person respects rules and acts honestly, while keeping a practical perspective on real-world situations.

In daily responsibilities, they follow policies dependably without becoming overly rigid or legalistic.

In team settings, they are honest, fair, and reliable, balancing duty with practical common sense.

Overall, this score indicates a trustworthy, balanced character—honest, fair, and practical.`,
      behaviouralCharacteristics: [
        "Follows rules and policies dependably",
        "Acts honestly while keeping a practical perspective",
        "Balances duty with real-world common sense",
        "Trustworthy team member"
      ],
      practicalInterpretation: "Demonstrates balanced moral standards. Trustworthy and reliable while remaining practical.",
      strengths: [
        "Good personal integrity and fairness",
        "Dependable adherence to standard policies",
        "Practical common sense regarding rules",
        "Builds steady trust with peers"
      ],
      areasForAttention: [
        "Ensuring consistent ethical standards during high-pressure deadlines",
        "Communicating clear guidelines when managing others"
      ]
    }
  },

  // 14. Self Control (Sc)
  Sc: {
    code: "Sc",
    name: "Self Control",
    high: {
      shortMeaning: "Organized, disciplined, and systematic. Plans ahead and controls impulses well.",
      detailedExplanation: `A high score in Self Control means the person is organized, self-disciplined, and methodical. They like planning ahead, keeping work tidy, and controlling their impulses carefully.

In daily tasks, this person works in a structured, orderly way. They manage time well, keep track of details, and finish assignments systematically according to plan.

In team settings, their strong self-discipline brings order and organization to projects. They ensure deadlines are met and details are not overlooked.

Key strengths include high organization, discipline, and time management. Areas for attention involve developing flexibility when unexpected events disrupt their planned schedule.`,
      behaviouralCharacteristics: [
        "Keeps work organized, tidy, and well-structured",
        "Plans tasks ahead and follows schedules disciplinedly",
        "Controls emotional and behavioral impulses effectively",
        "Pays close attention to order and detail"
      ],
      practicalInterpretation: "Excellent for planning, project management, and organized execution roles. Ensures systematic work delivery.",
      strengths: [
        "High self-discipline and task organization",
        "Reliable time management and planning",
        "Strong impulse control and focus",
        "Systematic, orderly approach to goals"
      ],
      areasForAttention: [
        "Developing comfort when plans change unexpectedly",
        "Avoiding perfectionism that slows down decision-making",
        "Accepting spontaneous, unplanned ideas when beneficial"
      ]
    },
    low: {
      shortMeaning: "Spontaneous, flexible, and casual. Prefers working without rigid schedules.",
      detailedExplanation: `A low score in Self Control means the person is spontaneous, flexible, and unhurried about strict planning. They prefer working loosely and responding to things as they happen rather than following rigid schedules.

In daily work, this person likes variety and freedom. They may find detailed organization tedious and prefer working in bursts of energy rather than following a strict step-by-step timetable.

In team settings, their spontaneous style brings flexibility and adaptability. However, they may benefit from reminder systems or organization tools to ensure details and deadlines are not missed.

Key strengths include high spontaneity, flexibility, and adaptability. Areas for attention involve building daily habits for organization, time tracking, and task follow-through.`,
      behaviouralCharacteristics: [
        "Prefers working spontaneously rather than following strict plans",
        "Dislikes rigid schedules, detail tracking, or tight routines",
        "Works comfortably in loose, flexible environments",
        "Responds adaptively to immediate, unplanned events"
      ],
      practicalInterpretation: "Works well in fluid, dynamic environments that require immediate reaction. Benefits from simple organizational tools.",
      strengths: [
        "High spontaneity and quick reaction to immediate events",
        "Comfortable working without rigid structures",
        "Brings flexibility to fluid situations",
        "Unburdened by strict routines"
      ],
      areasForAttention: [
        "Using simple calendars or lists to track deadlines",
        "Ensuring small details are not overlooked during execution",
        "Building steady follow-through on long-term routine projects"
      ]
    },
    average: {
      shortMeaning: "Balanced self-control. Moderately organized, balancing planning with spontaneous action.",
      detailedExplanation: `A moderate score in Self Control reflects a practical balance between organization and flexibility. This person plans important work effectively while remaining open to spontaneous changes when needed.

In practical tasks, they keep reasonable order and track deadlines dependably without getting stressed by minor disorganization.

In team settings, they contribute to structured progress while remaining flexible and easy to work with.

Overall, this score indicates a well-rounded working style—organized enough to deliver, flexible enough to adapt.`,
      behaviouralCharacteristics: [
        "Maintains reasonable organization for daily tasks",
        "Plans key deadlines while remaining flexible",
        "Controls impulses effectively under normal conditions",
        "Keeps a balanced daily routine"
      ],
      practicalInterpretation: "Demonstrates balanced self-control. Organized enough for reliable delivery while remaining adaptable.",
      strengths: [
        "Practical task organization",
        "Balanced mix of planning and flexibility",
        "Dependable follow-through on key goals",
        "Healthy personal discipline"
      ],
      areasForAttention: [
        "Enhancing organization systems during unusually busy periods",
        "Periodically reviewing task priorities"
      ]
    }
  },

  // 15. Sensitivity (Se)
  Se: {
    code: "Se",
    name: "Sensitivity",
    high: {
      shortMeaning: "Empathetic, caring, and sensitive. Values feelings, art, and personal relationships.",
      detailedExplanation: `A high score in Sensitivity means the person is empathetic, caring, and emotionally perceptive. They pay close attention to how others feel and value warm, supportive relationships.

In daily life, this person shows deep empathy and compassion. They notice subtle emotional changes in others, listen with care, and appreciate art, nature, and beauty.

In team settings, their sensitivity helps build a warm, inclusive, and caring environment. They care about people's well-being alongside task completion.

Key strengths include deep empathy, caring nature, and interpersonal warmth. Areas for attention involve building emotional resilience so they do not absorb others' stress or feel easily hurt by harsh criticism.`,
      behaviouralCharacteristics: [
        "Shows deep empathy and care for others' feelings",
        "Notices subtle emotional moods in group settings",
        "Values warm, personal, and supportive relationships",
        "Appreciates art, creativity, and thoughtful expression"
      ],
      practicalInterpretation: "Excellent for counseling, caregiving, HR, or team-support roles. Brings deep empathy and personal care.",
      strengths: [
        "High empathy and emotional understanding",
        "Caring and supportive interpersonal style",
        "Builds warm, inclusive, and trusting connections",
        "Thoughtful consideration of people's needs"
      ],
      areasForAttention: [
        "Protecting personal energy so others' stress doesn't cause personal burnout",
        "Handling objective criticism without taking it personally",
        "Making tough, objective decisions when feelings must be set aside"
      ]
    },
    low: {
      shortMeaning: "Tough-minded, logical, and practical. Focuses on facts rather than emotions.",
      detailedExplanation: `A low score in Sensitivity means the person is tough-minded, objective, and logical. They focus on facts, data, and practical results rather than emotional feelings.

In daily tasks, this person approaches problems with cool logic. They do not get easily swayed by emotional arguments, preferring hard facts and objective reasoning.

In team settings, they bring a clear, matter-of-fact perspective. They can make difficult decisions without being slowed down by emotional hesitation.

Key strengths include tough-minded logic, objective judgment, and emotional independence. Areas for attention involve making sure they express empathy so colleagues feel supported during difficult times.`,
      behaviouralCharacteristics: [
        "Focuses on cold logic, facts, and practical results",
        "Not easily swayed by emotional arguments or sentiment",
        "Handles tough situations with objective detachment",
        "Prefers direct, matter-of-fact discussions"
      ],
      practicalInterpretation: "Works well in high-pressure, technical, or tough decision-making roles requiring unemotional objectivity.",
      strengths: [
        "Strong objective logic and practical realism",
        "Unmoved by emotional pressure during decisions",
        "Clear, matter-of-fact problem-solving",
        "High emotional independence"
      ],
      areasForAttention: [
        "Showing active empathy so colleagues feel supported",
        "Considering the human and emotional impact of decisions",
        "Softening direct feedback during sensitive team discussions"
      ]
    },
    average: {
      shortMeaning: "Balanced sensitivity. Empathetic to others while keeping a logical, practical perspective.",
      detailedExplanation: `A moderate score in Sensitivity reflects a healthy balance between empathy and logic. This person cares about people's feelings, but they can still make practical, logical decisions when required.

In daily tasks, they listen with empathy while keeping focus on practical problem-solving.

In team settings, they relate warmly to colleagues while keeping work moving forward effectively.

Overall, this score indicates a well-rounded interpersonal style—caring yet practical.`,
      behaviouralCharacteristics: [
        "Considers others' feelings while staying practical",
        "Balances logical facts with personal empathy",
        "Maintains pleasant, supportive working relationships",
        "Handles objective feedback constructively"
      ],
      practicalInterpretation: "Demonstrates balanced sensitivity. Empathetic and approachable while maintaining objective practical focus.",
      strengths: [
        "Balanced approach between empathy and logic",
        "Good interpersonal listening and understanding",
        "Practical and fair decision-making",
        "Approachable team posture"
      ],
      areasForAttention: [
        "Continuing to active listen during high-stress discussions",
        "Ensuring clear emotional support during team challenges"
      ]
    }
  },

  // 16. Shrewdness (Sh)
  Sh: {
    code: "Sh",
    name: "Shrewdness",
    high: {
      shortMeaning: "Diplomatic, polished, and socially smart. Manages communication with tact and care.",
      detailedExplanation: `A high score in Shrewdness means the person is diplomatic, socially clever, and tactful. They are careful with their words and understand how to navigate social dynamics smoothly.

In daily communication, this person thinks before speaking. They choose their words carefully to avoid unnecessary conflict and to present ideas in the most effective, persuasive way.

In professional settings, their diplomatic skill helps them manage relationships, negotiate agreements, and handle delicate situations with polish and grace.

Key strengths include diplomacy, social awareness, and tactful communication. Areas for attention include ensuring their diplomatic style is matched with genuine openness so others feel deep trust.`,
      behaviouralCharacteristics: [
        "Communicates with high diplomacy, polish, and tact",
        "Thinks carefully about word choice before speaking",
        "Understands social dynamics and handles delicate topics well",
        "Manages impressions and professional relationships carefully"
      ],
      practicalInterpretation: "Great for negotiation, diplomacy, client management, or senior communications. Handles delicate situations with polish.",
      strengths: [
        "High diplomatic skill and social awareness",
        "Polished, tactful communication in delicate settings",
        "Smooth negotiation and relationship management",
        "Avoids unnecessary interpersonal conflict"
      ],
      areasForAttention: [
        "Ensuring diplomatic phrasing is paired with genuine openness",
        "Sharing direct opinions when immediate candor is required",
        "Building authentic, open trust with close team members"
      ]
    },
    low: {
      shortMeaning: "Frank, direct, and straightforward. Speaks openly without a filter or complex diplomacy.",
      detailedExplanation: `A low score in Shrewdness means the person is frank, straightforward, and direct. They say what they think clearly without using diplomatic filters or indirect language.

In daily interactions, this person values transparency and honesty. They express thoughts openly, preferring to be direct rather than beating around the bush.

In team settings, their straightforward style means everyone knows exactly where they stand. However, they should take care that extreme directness is not mistaken for bluntness or lack of tact.

Key strengths include openness, transparency, and direct honesty. Areas for attention involve softening communication when dealing with sensitive people or delicate topics.`,
      behaviouralCharacteristics: [
        "Speaks directly, candidly, and without a filter",
        "Values complete transparency and plain speaking",
        "Avoids indirect political phrasing or diplomatic maneuvers",
        "Expresses views openly and immediately"
      ],
      practicalInterpretation: "Transparent and genuine. Works best in environments that value direct, unfiltered communication.",
      strengths: [
        "Complete transparency and straightforward honesty",
        "No hidden agendas; easy to know where they stand",
        "Direct problem-solving without indirect beating around the bush",
        "Authentic and unpretentious style"
      ],
      areasForAttention: [
        "Using extra tact when delivering difficult or sensitive feedback",
        "Considering how direct statements might affect listener feelings",
        "Developing diplomatic phrasing for formal or delicate meetings"
      ]
    },
    average: {
      shortMeaning: "Balanced communication. Direct and honest while remaining polite and respectful.",
      detailedExplanation: `A moderate score in Shrewdness reflects a sensible, balanced communication style. This person is honest and direct, but they express themselves with politeness and common-sense tact.

In daily work, they communicate clearly without being blunt or overly political.

In team settings, they handle discussions with practical respect, sharing ideas openly while maintaining good professional boundaries.

Overall, this score reflects a clean, effective communication style—clear, fair, and polite.`,
      behaviouralCharacteristics: [
        "Communicates clearly with politeness and common sense",
        "Shares honest views while respecting listener feelings",
        "Maintains healthy, straightforward professional relationships",
        "Handles routine meetings with clear tact"
      ],
      practicalInterpretation: "Demonstrates balanced communication. Clear, honest, and respectful in team and professional settings.",
      strengths: [
        "Clear and honest communication style",
        "Good balance between directness and politeness",
        "Practical social awareness",
        "Easy and authentic to work with"
      ],
      areasForAttention: [
        "Developing specialized diplomatic negotiation skills for complex deals",
        "Tailoring communication carefully for high-stakes stakeholders"
      ]
    }
  },

  // 17. Self Sufficiency (Ss)
  Ss: {
    code: "Ss",
    name: "Self Sufficiency",
    high: {
      shortMeaning: "Independent and self-reliant. Prefers figuring things out and working on their own.",
      detailedExplanation: `A high score in Self Sufficiency means the person is independent, autonomous, and self-reliant. They prefer solving problems on their own and feel comfortable making decisions independently.

In daily work, this person thrives when given autonomy. They do not need constant check-ins or group discussions to stay productive; they figure things out by themselves and take ownership of their tasks.

In team settings, while they can collaborate when required, they naturally gravitate toward solo assignments where they can work quietly without interruptions.

Key strengths include high independence, self-reliance, and autonomous problem-solving. Areas for attention involve remembering to check in with the team and asking for input when complex tasks require group wisdom.`,
      behaviouralCharacteristics: [
        "Prefers working independently and making own decisions",
        "Figures out solutions self-reliantly without needing constant help",
        "Enjoys autonomous tasks free from frequent interruptions",
        "Self-contained and resourceful"
      ],
      practicalInterpretation: "Ideal for remote, solo, or autonomous roles. Thrives when given full ownership of independent projects.",
      strengths: [
        "Exceptional independence and self-reliance",
        "High autonomy and self-directed problem solving",
        "Does not rely on group reassurance to take action",
        "Resourceful and self-motivated"
      ],
      areasForAttention: [
        "Asking for help early when facing overwhelming obstacles",
        "Keeping team members updated on solo progress",
        "Actively participating in group brainstorming sessions"
      ]
    },
    low: {
      shortMeaning: "Team-oriented and collaborative. Prefers working together and sharing decision-making.",
      detailedExplanation: `A low score in Self Sufficiency means the person is team-oriented, social, and collaborative. They prefer working alongside others, sharing ideas, and making decisions together as a group.

In daily responsibilities, this person enjoys shared activities and frequent consultation. They feel most confident when they can discuss plans with colleagues before taking action.

In team settings, they are an engaging, inclusive team player who thrives on group energy and mutual support.

Key strengths include strong team collaboration, inclusivity, and shared decision-making. Areas for attention involve building confidence to make solo decisions when working alone.`,
      behaviouralCharacteristics: [
        "Prefers working in teams and consulting colleagues frequently",
        "Enjoys shared decision-making and group brainstorming",
        "Feels most confident when supported by team members",
        "Values group input and consensus"
      ],
      practicalInterpretation: "Works best in collaborative, team-centric environments. Thrives on group interaction and shared goals.",
      strengths: [
        "Strong team collaboration and group spirit",
        "Actively seeks input and builds consensus",
        "Inclusive and supportive of colleagues",
        "Reduces solo decision risks through group discussion"
      ],
      areasForAttention: [
        "Developing confidence to make independent decisions when alone",
        "Working productively during long periods of solo isolation",
        "Taking solo initiative without waiting for group approval"
      ]
    },
    average: {
      shortMeaning: "Balanced independence. Capable of working alone while collaborating smoothly with teams.",
      detailedExplanation: `A moderate score in Self Sufficiency reflects a practical balance between independence and teamwork. This person can focus and deliver results alone, but they are equally happy to collaborate in group projects.

In daily tasks, they manage solo assignments dependably, but they don't hesitate to reach out to colleagues when joint effort is helpful.

In team settings, they contribute smoothly to group goals while keeping accountability for their individual part.

Overall, this score reflects a practical, versatile work style—independent when needed, collaborative always.`,
      behaviouralCharacteristics: [
        "Works dependably on solo tasks when required",
        "Collaborates smoothly in group projects",
        "Asks for help appropriately when stuck",
        "Balances personal autonomy with team goals"
      ],
      practicalInterpretation: "Demonstrates balanced self-sufficiency. Adaptable to both independent assignments and team projects.",
      strengths: [
        "Versatile working capability (solo or team)",
        "Good balance between autonomy and consultation",
        "Practical problem-solving mindset",
        "Healthy communication with peers"
      ],
      areasForAttention: [
        "Knowing when to push ahead independently vs when to consult the team",
        "Maintaining regular project updates during solo work phases"
      ]
    }
  },

  // 18. Suspiciousness (Su)
  Su: {
    code: "Su",
    name: "Suspiciousness",
    high: {
      shortMeaning: "Cautious, questioning, and vigilant. Verifies facts before trusting people or situations.",
      detailedExplanation: `A high score in Suspiciousness means the person is cautious, questioning, and careful about taking things at face value. They naturally verify facts, check details, and look for hidden catches before placing trust.

In daily situations, this person is not easily fooled or misled. They double-check agreements, question assumptions, and want to see solid evidence before accepting claims.

In professional settings, their cautious nature makes them excellent at risk assessment, quality control, and fraud prevention. However, they should be careful not to let excessive doubt create unnecessary tension with colleagues.

Key strengths include high vigilance, thorough risk checking, and critical thinking. Areas for attention involve building open trust with proven, reliable partners.`,
      behaviouralCharacteristics: [
        "Verifies facts and evidence before placing trust",
        "Questions assumptions and looks for hidden catches",
        "Cautious and vigilant in new or unfamiliar situations",
        "Protects interests through careful double-checking"
      ],
      practicalInterpretation: "Great for risk management, auditing, legal checking, or quality verification roles. Prevents gullible mistakes.",
      strengths: [
        "Sharp risk evaluation and critical thinking",
        "Protects plans against hidden traps or errors",
        "Not easily misled or taken advantage of",
        "Thorough verification of facts"
      ],
      areasForAttention: [
        "Giving trusted team members the benefit of the doubt",
        "Avoiding unnecessary skepticism toward well-meaning partners",
        "Building warm, open trust in ongoing relationships"
      ]
    },
    low: {
      shortMeaning: "Trusting, open, and accepting. Expects the best in people and situations.",
      detailedExplanation: `A low score in Suspiciousness means the person is trusting, open-minded, and easy to get along with. They naturally expect the best in others and assume good intentions unless proven otherwise.

In daily interactions, this person builds rapport quickly because they treat people with immediate trust and openness. They are free from cynicism and foster warm, easygoing relationships.

In team settings, their trusting nature creates an open, harmonious atmosphere. However, they should remember to verify important facts and contracts to protect themselves against occasional misunderstandings.

Key strengths include openness, warm trust, and ease of relationship building. Areas for attention involve double-checking important details to avoid being overly trusting.`,
      behaviouralCharacteristics: [
        "Treats others with immediate trust and openness",
        "Assumes good intentions in people and situations",
        "Builds warm, easygoing relationships without suspicion",
        "Free from cynicism or guarded defensiveness"
      ],
      practicalInterpretation: "Builds quick, trusting connections easily. Benefits from standard double-checking procedures on contracts and details.",
      strengths: [
        "Fosters immediate, open trust in relationships",
        "Positive, non-defensive interpersonal approach",
        "Creates a welcoming, harmonious atmosphere",
        "Easy to collaborate with"
      ],
      areasForAttention: [
        "Verifying important contracts and details carefully before agreeing",
        "Maintaining healthy caution when dealing with unknown vendors or data",
        "Checking facts independently rather than relying solely on promises"
      ]
    },
    average: {
      shortMeaning: "Balanced trust and caution. Open to people while keeping sensible verification.",
      detailedExplanation: `A moderate score in Suspiciousness reflects a healthy, practical balance between trust and caution. This person is warm and open with people, but they keep common-sense vigilance when dealing with important decisions or contracts.

In practical situations, they trust team members dependably while verifying key details when stakes are high.

In team settings, they build positive working relationships without being naive or overly cynical.

Overall, this score reflects a sensible, realistic attitude—trusting overall, cautious when necessary.`,
      behaviouralCharacteristics: [
        "Trusts colleagues while maintaining common-sense vigilance",
        "Verifies important details when stakes are high",
        "Builds open, positive relationships dependably",
        "Balances optimism with realistic checking"
      ],
      practicalInterpretation: "Demonstrates balanced trust. Open and approachable while maintaining practical caution on key details.",
      strengths: [
        "Healthy balance between trust and vigilance",
        "Realistic evaluation of people and plans",
        "Approachable yet sensible social posture",
        "Good real-world judgment"
      ],
      areasForAttention: [
        "Continuing clear fact verification on high-impact projects",
        "Maintaining open communication during misunderstandings"
      ]
    }
  },

  // 19. Social Warmth (Sw)
  Sw: {
    code: "Sw",
    name: "Social Warmth",
    high: {
      shortMeaning: "Warm, friendly, and outgoing. Enjoys connecting with people and building friendships.",
      detailedExplanation: `A high score in Social Warmth means the person is genuinely warm, friendly, and approachable. They naturally enjoy being around people, starting conversations, and making others feel welcome.

In daily life, this person radiates kindness and hospitality. They like sharing experiences, getting to know colleagues personally, and building a supportive social environment.

In team settings, their warmth acts as a social glue that brings people together. They build morale, smooth over tensions, and create inclusive group connections.

Key strengths include genuine friendliness, interpersonal warmth, and relationship building. Areas for attention include maintaining professional boundaries when tough business decisions are needed.`,
      behaviouralCharacteristics: [
        "Approaches people with genuine friendliness and warmth",
        "Enjoys connecting, chatting, and building personal rapport",
        "Makes others feel welcome and included in group settings",
        "Expresses empathy and personal interest in colleagues"
      ],
      practicalInterpretation: "Excellent for community building, HR, client relations, or hospitality roles. Creates inclusive, warm team settings.",
      strengths: [
        "Exceptional social warmth and approachability",
        "Builds strong, supportive personal relationships easily",
        "Creates a welcoming, positive group environment",
        "Fosters team unity and morale"
      ],
      areasForAttention: [
        "Maintaining professional distance when objective business choices are needed",
        "Balancing social chat time with quiet task focus",
        "Respecting quieter colleagues who prefer more personal space"
      ]
    },
    low: {
      shortMeaning: "Reserved, formal, and private. Prefers task focus and clear professional boundaries.",
      detailedExplanation: `A low score in Social Warmth means the person is reserved, formal, and private. They prefer focusing directly on work tasks rather than engaging in casual social chat or personal bonding.

In daily activities, this person maintains clear, professional boundaries. They are polite and businesslike, preferring focused, objective communication over small talk.

In team settings, they bring a clear, task-oriented focus free from emotional drama. They respect others' privacy and expect their own personal boundaries to be respected.

Key strengths include professional boundaries, task focus, and objective communication. Areas for attention involve showing warmth on occasion so others do not mistake their quietness for coldness.`,
      behaviouralCharacteristics: [
        "Prefers quiet, task-focused work over casual social chat",
        "Maintains clear, formal professional boundaries",
        "Private about personal life in workplace settings",
        "Communicates in a direct, businesslike manner"
      ],
      practicalInterpretation: "Works well in technical, formal, or task-focused roles where clear professional distance is valued.",
      strengths: [
        "Strong task focus without social distraction",
        "Maintains clear, professional boundaries",
        "Objective, businesslike communication",
        "Respects organizational formality"
      ],
      areasForAttention: [
        "Engaging in brief friendly greetings to build team rapport",
        "Showing personal interest when colleagues celebrate milestones",
        "Ensuring quiet formality is not perceived as distant or unapproachable"
      ]
    },
    average: {
      shortMeaning: "Balanced social warmth. Friendly and pleasant while keeping comfortable boundaries.",
      detailedExplanation: `A moderate score in Social Warmth reflects a pleasant, balanced social style. This person is friendly, polite, and easy to talk to, while maintaining comfortable professional boundaries.

In daily work, they enjoy good company and friendly conversations without getting distracted from their core responsibilities.

In team settings, they relate warmly to colleagues while respecting everyone's need for personal space and quiet work time.

Overall, this score indicates a well-balanced social style—approachable, polite, and practical.`,
      behaviouralCharacteristics: [
        "Friendly and polite in daily workplace interactions",
        "Balances warm conversation with focused work time",
        "Maintains pleasant, respectful relationships with peers",
        "Participates comfortably in team social gatherings"
      ],
      practicalInterpretation: "Demonstrates balanced social warmth. Friendly and approachable while maintaining professional focus.",
      strengths: [
        "Pleasant, agreeable social presence",
        "Good balance between friendliness and task focus",
        "Respectful of personal boundaries",
        "Easy to work alongside"
      ],
      areasForAttention: [
        "Taking time to check in personally with colleagues during stressful projects",
        "Fostering deeper connections when building key partnerships"
      ]
    }
  },

  // 20. Tension (Tn)
  Tn: {
    code: "Tn",
    name: "Tension",
    high: {
      shortMeaning: "Driven, energetic, and urgent. Experiences high internal energy and deadline drive.",
      detailedExplanation: `A high score in Tension means the person has high internal drive, urgency, and restless energy. They feel a strong desire to get things done quickly and dislike standing still or waiting around.

In daily tasks, this energy drives high output and rapid action. They move fast, push deadlines, and want to resolve open issues immediately.

However, if this high energy is not managed well, it can lead to feelings of restlessness, impatience, or physical fatigue during slow periods or delays.

Key strengths include high task urgency, fast pace, and energetic drive. Areas for attention involve learning relaxation techniques, pacing work, and staying patient during necessary delays.`,
      behaviouralCharacteristics: [
        "Pushes tasks forward with high urgency and energy",
        "Feels restless when progress is slow or delayed",
        "Prefers fast-paced action over waiting around",
        "High internal drive to resolve open items quickly"
      ],
      practicalInterpretation: "High task urgency and fast action. Benefits from stress-pacing habits and clear, prioritized task lists.",
      strengths: [
        "High drive and sense of task urgency",
        "Pushes projects forward rapidly",
        "High energy during busy execution phases",
        "Dislikes wasting time"
      ],
      areasForAttention: [
        "Practicing stress-pacing techniques to avoid physical exhaustion",
        "Staying patient when waiting on input from others",
        "Allowing time for calm relaxation and rest",
        "Channeling high energy into top priorities"
      ]
    },
    low: {
      shortMeaning: "Relaxed, calm, and unhurried. Enjoys a peaceful, steady pace of work and life.",
      detailedExplanation: `A low score in Tension means the person is relaxed, calm, and unhurried. They maintain a peaceful internal baseline and rarely feel rushed or flustered by daily events.

In daily responsibilities, this person works at a calm, steady speed. They take things step-by-step and do not allow pressure to create internal agitation or panic.

In team settings, their calm nature provides a relaxing, steadying influence on those around them during stressful moments.

Key strengths include calm relaxation, patience, and freedom from internal stress. Areas for attention involve building a sense of urgency when tight deadlines require fast action.`,
      behaviouralCharacteristics: [
        "Maintains a calm, relaxed, and unhurried pace",
        "Rarely feels agitated, tense, or flustered by pressure",
        "Handles delays with natural patience",
        "Enjoys a peaceful working environment"
      ],
      practicalInterpretation: "Calm and steady under pressure. Benefits from clear deadline reminders when rapid action is required.",
      strengths: [
        "High personal calm and relaxation",
        "Unflustered baseline under routine pressure",
        "Patient influence on team members",
        "Free from unnecessary internal stress"
      ],
      areasForAttention: [
        "Building a fast pace when tight deadlines demand quick action",
        "Showing active urgency during emergency situations",
        "Ensuring steady momentum on time-sensitive targets"
      ]
    },
    average: {
      shortMeaning: "Balanced energy. Works with steady urgency without feeling overly stressed or tense.",
      detailedExplanation: `A moderate score in Tension reflects a healthy, balanced level of energy and drive. This person works with steady focus and appropriate urgency when deadlines approach, while remaining calm and relaxed during normal work.

In practical tasks, they push forward dependably without feeling constantly agitated or overwhelmed.

In team settings, they contribute a steady, reliable rhythm—moving work along effectively while keeping a pleasant, balanced mood.

Overall, this score indicates a healthy, manageable energy level—driven when needed, calm always.`,
      behaviouralCharacteristics: [
        "Works with steady, healthy drive toward deadlines",
        "Maintains calm composure during normal work routines",
        "Responds to urgent tasks with appropriate energy",
        "Keeps a balanced daily pace"
      ],
      practicalInterpretation: "Demonstrates balanced energy. Works with steady drive while maintaining good calm and well-being.",
      strengths: [
        "Healthy, manageable energy level",
        "Good balance between drive and relaxation",
        "Steady productivity without burnout",
        "Calm yet focused task approach"
      ],
      areasForAttention: [
        "Pacing energy during extended peak-workload seasons",
        "Prioritizing key tasks during busy weeks"
      ]
    }
  }
};

/**
 * Retrieves the full structured interpretation object for a dimension and Sten score
 */
export function getDimensionInterpretation(dimCode, stenScore) {
  const levelKey = getStenClassificationLevel(stenScore);
  const dimData = MAPS_INTERPRETATIONS[dimCode];

  if (!dimData) {
    console.warn(`[Psychometric Mapping Warning] Missing interpretation mapping for dimension code: "${dimCode}" with Sten Score: ${stenScore}`);
    return {
      code: dimCode,
      name: dimCode,
      levelKey,
      level: levelKey === 'high' ? 'High' : levelKey === 'low' ? 'Low' : 'Average / Moderate',
      displayLevel: levelKey === 'high' ? 'High' : levelKey === 'low' ? 'Low' : 'Average / Moderate',
      shortMeaning: "Score is within normal range.",
      detailedExplanation: "This score shows a balanced tendency. The person usually adapts their response depending on the situation.",
      behaviouralCharacteristics: ["Shows balanced responses in everyday situations"],
      practicalInterpretation: "Normal, balanced score level.",
      strengths: ["Balanced trait expression"],
      areasForAttention: ["General self-improvement"]
    };
  }

  const levelData = dimData[levelKey] || dimData['average'];

  return {
    code: dimCode,
    name: dimData.name,
    levelKey,
    level: levelKey === 'high' ? 'High' : levelKey === 'low' ? 'Low' : 'Average / Moderate',
    displayLevel: levelKey === 'high' ? 'High' : levelKey === 'low' ? 'Low' : 'Average / Moderate',
    shortMeaning: levelData.shortMeaning,
    detailedExplanation: levelData.detailedExplanation,
    detailedAnalysis: levelData.detailedExplanation,
    behaviouralCharacteristics: levelData.behaviouralCharacteristics || [],
    practicalInterpretation: levelData.practicalInterpretation || "",
    strengths: levelData.strengths || [],
    areasForAttention: levelData.areasForAttention || []
  };
}
