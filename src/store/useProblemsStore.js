import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const JS_DEFAULT = `// Two Sum — LeetCode #1
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}

// Test it
const result = twoSum([2, 7, 11, 15], 9);
console.log("Result:", result);
console.log("Expected: [0, 1]");
console.log("Pass:", JSON.stringify(result) === JSON.stringify([0, 1]));
`

const PY_DEFAULT = `# Two Sum — LeetCode #1
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Test it
result = two_sum([2, 7, 11, 15], 9)
print("Result:", result)
print("Expected: [0, 1]")
print("Pass:", result == [0, 1])
`

function makeDefaultProblem() {
  return {
    id: crypto.randomUUID(),
    title: 'Two Sum',
    language: 'javascript',
    jsCode: JS_DEFAULT,
    pyCode: PY_DEFAULT,
    complexity: { time: 'O(n)', space: 'O(n)', notes: ['HashMap/HashSet gives O(1) average lookup time'] },
    createdAt: Date.now(),
    lastEditedAt: Date.now(),
  }
}

function makeBlankProblem(index) {
  return {
    id: crypto.randomUUID(),
    title: `Problem ${index}`,
    language: 'javascript',
    jsCode: `// Write your solution here\nfunction solution() {\n  \n}\n\nconsole.log(solution());\n`,
    pyCode: `# Write your solution here\ndef solution():\n    pass\n\nprint(solution())\n`,
    complexity: { time: null, space: null, notes: [] },
    createdAt: Date.now(),
    lastEditedAt: Date.now(),
  }
}

const defaultProblem = makeDefaultProblem()

export const useProblemsStore = create(
  persist(
    (set, get) => ({
      problems: [defaultProblem],
      activeId: defaultProblem.id,

      setActiveId: (id) => set({ activeId: id }),

      createProblem: () => {
        const { problems } = get()
        const newProblem = makeBlankProblem(problems.length + 1)
        set({ problems: [...problems, newProblem], activeId: newProblem.id })
      },

      updateProblem: (id, patch) => {
        set((state) => ({
          problems: state.problems.map((p) =>
            p.id === id ? { ...p, ...patch, lastEditedAt: Date.now() } : p
          ),
        }))
      },

      deleteProblem: (id) => {
        const { problems, activeId } = get()
        if (problems.length <= 1) return
        const idx = problems.findIndex((p) => p.id === id)
        const next = problems[idx + 1] || problems[idx - 1]
        set({
          problems: problems.filter((p) => p.id !== id),
          activeId: activeId === id ? next.id : activeId,
        })
      },

      renameProblem: (id, title) => {
        set((state) => ({
          problems: state.problems.map((p) =>
            p.id === id ? { ...p, title } : p
          ),
        }))
      },
    }),
    {
      name: 'playcode-problems',
    }
  )
)
