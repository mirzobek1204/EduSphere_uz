// Simulated contextual AI Tutor service (structured for future real LLM API integration)

export const TUTOR_SUBJECTS = [
  'Programming',
  'Mathematics',
  'Computer Science',
  'Physics',
  'English',
  'General Academic',
];

export const TUTOR_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const SUGGESTED_PROMPTS = [
  'Explain Python loops with an example',
  'How do derivatives work in Calculus?',
  'Give me a practice exercise on Linear Algebra',
  'Quiz me on Data Structures',
  'How do neural networks learn with backpropagation?',
];

export function generateTutorResponse({ prompt, subject = 'General Academic', difficulty = 'Intermediate' }) {
  const q = String(prompt || '').trim();
  const lower = q.toLowerCase();

  // 1. Quiz trigger
  if (lower.includes('quiz') || lower.includes('test me')) {
    if (lower.includes('math') || lower.includes('calc') || lower.includes('deriv') || subject === 'Mathematics') {
      return {
        text: `Here is an interactive ${difficulty} Mathematics quick check:`,
        quiz: {
          question: 'What is the derivative of f(x) = 4x³ − 2x + 9?',
          options: ['12x² − 2', '4x² − 2', '12x³ − 2', '12x² + 9'],
          answerIndex: 0,
          explanation: 'Apply the power rule term-by-term: d/dx(4x³) = 12x², d/dx(-2x) = -2, and constant 9 vanishes.',
        },
      };
    }
    if (lower.includes('python') || lower.includes('loop') || subject === 'Programming') {
      return {
        text: `Here is an interactive ${difficulty} Python quick check:`,
        quiz: {
          question: 'How many times does `for i in range(2, 10, 2):` execute?',
          options: ['3 times', '4 times', '5 times', '8 times'],
          answerIndex: 1,
          explanation: 'range(2, 10, 2) yields 2, 4, 6, 8 — four iterations total (10 is excluded).',
        },
      };
    }
    return {
      text: `Here is an interactive ${difficulty} Computer Science check:`,
      quiz: {
        question: 'Which data structure uses FIFO (First-In, First-Out) ordering, ideal for BFS traversal?',
        options: ['Stack', 'Queue', 'Binary Tree', 'Hash Set'],
        answerIndex: 1,
        explanation: 'A Queue processes elements in arrival order (FIFO), which is why Breadth-First Search uses it.',
      },
    };
  }

  // 2. Practice exercise trigger
  if (lower.includes('practice') || lower.includes('exercise') || lower.includes('problem')) {
    if (lower.includes('linear') || lower.includes('matrix') || subject === 'Mathematics') {
      return {
        text: `Practice Exercise (${difficulty} · Mathematics):\n\nGiven matrix A = [[2, 1], [1, 2]] and vector v = [3, 3]:\n1. Compute the product A·v.\n2. Notice whether A·v is a scalar multiple of v. If so, what is the eigenvalue λ?\n\nHint: Multiply row 1 by v: 2(3) + 1(3) = 9.`,
        code: 'A·v = [2*3 + 1*3, 1*3 + 2*3] = [9, 9] = 3 * [3, 3]\n# Eigenvalue λ = 3 for eigenvector v = [3, 3]',
      };
    }
    return {
      text: `Practice Exercise (${difficulty} · ${subject}):\n\nWrite a function \`count_vowels(text)\` that loops through a string and returns how many vowels (a, e, i, o, u) appear, ignoring uppercase/lowercase differences.\n\nTry testing it with "Al-Khwarizmi University" (expected answer: 8).`,
      code: 'def count_vowels(text: str) -> int:\n    vowels = set("aeiou")\n    return sum(1 for ch in text.lower() if ch in vowels)\n\nprint(count_vowels("Al-Khwarizmi University"))  # 8',
    };
  }

  // 3. Python / Loops / Functions
  if (lower.includes('python') || lower.includes('loop') || lower.includes('for ') || lower.includes('while') || lower.includes('function')) {
    const levelNote =
      difficulty === 'Beginner'
        ? 'Start by reading each line top-to-bottom: the loop variable updates once per pass.'
        : difficulty === 'Advanced'
          ? 'In production Python, prefer generator expressions or built-ins like sum()/enumerate() for clarity and speed.'
          : 'Use `for` when iterating over known sequences, and `while` when repeating until a condition changes.';

    return {
      text: `Python Loops Explained (${difficulty}):\n\nA \`for\` loop iterates directly over items in a sequence (like a list or \`range()\`), while a \`while\` loop repeats as long as a boolean condition stays True.\n\n${levelNote}`,
      code: '# For loop with enumerate\ntopics = ["Variables", "Loops", "Functions"]\nfor idx, topic in enumerate(topics, start=1):\n    print(f"{idx}. Studying {topic}")\n\n# While loop countdown\nsteps_left = 3\nwhile steps_left > 0:\n    print("Practicing...", steps_left)\n    steps_left -= 1',
    };
  }

  // 4. Derivatives / Integrals / Calculus
  if (lower.includes('deriv') || lower.includes('calcul') || lower.includes('integral') || lower.includes('limit')) {
    return {
      text: `Calculus Core Concept (${difficulty}):\n\nA derivative f'(x) measures the instantaneous rate of change (the slope of the tangent line) at any point x. By contrast, a definite integral ∫ₐᵇ f(x) dx accumulates the signed area under the curve between a and b.\n\nKey Rules to Remember:\n• Power Rule: d/dx(xⁿ) = n·xⁿ⁻¹\n• Chain Rule: d/dx[f(g(x))] = f'(g(x)) · g'(x)\n• Integration by Parts: ∫u dv = u·v − ∫v du`,
      code: 'Example: f(x) = 3x² + sin(2x)\nf\'(x) = 6x + 2·cos(2x)\n\nAt x = 0:\nf\'(0) = 6(0) + 2·cos(0) = 2',
    };
  }

  // 5. AI / Machine Learning / Neural Networks
  if (lower.includes('neural') || lower.includes('backprop') || lower.includes('machine learning') || lower.includes('gradient') || lower.includes('ai')) {
    return {
      text: `AI & Neural Networks (${difficulty}):\n\nA neural network learns in a 4-step loop:\n1. Forward Pass: Inputs flow through weighted layers + activation functions (like ReLU) to produce predictions.\n2. Loss Calculation: A loss function measures prediction error against ground truth.\n3. Backpropagation: The chain rule computes how much each weight contributed to the error (∂L/∂w).\n4. Optimizer Step: Gradient descent updates weights in the opposite direction of the gradient.`,
      code: '# Single gradient descent weight update\nw = w - learning_rate * dL_dw',
    };
  }

  // 6. Data Structures / Algorithms / CS
  if (lower.includes('data struct') || lower.includes('bfs') || lower.includes('dfs') || lower.includes('big o') || lower.includes('stack') || lower.includes('database') || lower.includes('sql')) {
    return {
      text: `Computer Science Breakdown (${difficulty}):\n\nChoosing the right data structure determines your algorithm's speed:\n• Hash Map / Dict: O(1) average lookup — great for counting & caching.\n• Stack (LIFO): Powers function call stacks, undo history, and DFS.\n• Queue (FIFO): Powers task scheduling and shortest-path BFS in unweighted graphs.\n• Binary Search Tree: O(log n) search when balanced.`,
      code: 'from collections import deque\n\ndef bfs(graph, start):\n    visited, queue = {start}, deque([start])\n    while queue:\n        node = queue.popleft()\n        for nxt in graph[node]:\n            if nxt not in visited:\n                visited.add(nxt)\n                queue.append(nxt)',
    };
  }

  // 7. Physics / English / General Academic
  if (lower.includes('physics') || lower.includes('force') || lower.includes('velocity') || subject === 'Physics') {
    return {
      text: `Physics Study Note (${difficulty}):\n\nAlways verify units first (SI: meters, kilograms, seconds). For kinematics with constant acceleration a:\n• v = v₀ + a·t\n• Δx = v₀·t + ½·a·t²\n• F_net = m·a (Newton's Second Law).`,
    };
  }

  if (lower.includes('essay') || lower.includes('writing') || lower.includes('english') || subject === 'English') {
    return {
      text: `Academic Writing Tip (${difficulty}):\n\nKeep each paragraph focused on one claim: start with a clear topic sentence, support it with specific evidence or an example, and end by linking back to your thesis. Avoid vague filler phrases and prefer active verbs.`,
    };
  }

  // 8. Sensible fallback describing simulated tutor capabilities
  return {
    text: `I am EduSphere's simulated AI Tutor for AKHU students (${subject} · ${difficulty}).\n\nRight now, I can give detailed explanations, code snippets, practice exercises, and interactive quizzes on:\n• Programming (Python loops, functions, OOP)\n• Mathematics (Derivatives, Integrals, Linear Algebra, Probability)\n• Computer Science (BFS/DFS, Data Structures, SQL)\n• Artificial Intelligence (Gradient Descent, Neural Networks)\n• Physics & Academic Writing\n\nTry asking: "Explain Python loops with an example" or "Quiz me on Calculus".`,
  };
}
