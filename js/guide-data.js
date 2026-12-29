/* The learning guide: units, topics, resources and practice problems.
 *
 * TOI publishes no syllabus. The units follow its stages instead: the published APCS scope (the entry
 * requirement) and TOI's practice topics, then what the selection papers of 2021 to 2025 used, then the
 * training camps with the IOI syllabus, which EGOI also uses. "Beyond the IOI syllabus" holds topics
 * TOI has used that IOI excludes. Topics only Codeforces and AtCoder ask for sit in the last unit.
 * The last field of a topic says where TOI or APCS uses it; it is empty where no use was found.
 *
 * Problem lines are "<judge> <id> <name>", with an optional " ~N" to set the level by hand:
 *   cf 279B Books            Codeforces, graded live from the API
 *   ac abc138_d Ki           AtCoder, graded from AtCoder Problems' difficulty model (~N where it has none)
 *   cs 1068 Weird Algorithm  CSES, graded from how many people solved it (~N where that misleads)
 *   kt hello Hello World!    Kattis, graded from the difficulty in guide-external.js
 *   oz CEOI18_glo Global Warming ~2100   oj.uz, for IOI, APIO, CEOI, BOI, EGOI and JOI Open. Level by hand.
 *   tj 2331 裁員風暴 (storm) ~1700        TIOJ, for TOI. Level by hand.
 *   bj 31286 Railway 2 ~1900             BOJ, for the KOI selection. Level by hand; learn.js lists the years.
 * JOI comes from AtCoder (ac), where solves fill in by themselves. learn.js reads the olympiad from the id
 * and lists those problems apart from the warm-ups. Keep warm-ups to about five where olympiads cover a topic.
 *
 * Resource lines are "<source> <path>":
 *   us silver/two-pointers   USACO Guide        cph 8    Competitive Programmer's Handbook, chapter 8
 *   oi misc/two-pointer/     OI Wiki (Chinese)  cpa x/y  cp-algorithms, without .html
 *   web https://... | Title  any other page
 */
window.M = window.M || {};

M.CPH = {
  1: 'Introduction', 2: 'Time complexity', 3: 'Sorting', 4: 'Data structures', 5: 'Complete search',
  6: 'Greedy algorithms', 7: 'Dynamic programming', 8: 'Amortized analysis', 9: 'Range queries',
  10: 'Bit manipulation', 11: 'Basics of graphs', 12: 'Graph traversal', 13: 'Shortest paths',
  14: 'Tree algorithms', 15: 'Spanning trees', 16: 'Directed graphs', 17: 'Strong connectivity',
  18: 'Tree queries', 19: 'Paths and circuits', 20: 'Flows and cuts', 21: 'Number theory',
  22: 'Combinatorics', 23: 'Matrices', 24: 'Probability', 25: 'Game theory', 26: 'String algorithms',
  27: 'Square root algorithms', 28: 'Segment trees revisited', 29: 'Geometry', 30: 'Sweep line algorithms'
};

M.UNITS = [
  { id: 'basics', name: 'First steps', stage: 'APCS 初級 and 中級, TOI 新手組', blurb: 'Write a correct program that does what the statement says.' },
  { id: 'techniques', name: 'Core techniques', stage: 'APCS 中高級 and 高級, TOI 潛力組', blurb: 'The ideas every later unit builds on. EGOI 初選 asks for APCS 實作 level 2 to enter, IOI 初選 for level 3.' },
  { id: 'selection', name: 'Selection test', stage: 'TOI 初選', blurb: 'What the 2021 to 2025 papers used, and the topics right next to it.' },
  { id: 'camp', name: 'Training camp, IOI and EGOI', stage: 'TOI 選訓營, APIO, IOI, EGOI', blurb: 'The rest of the IOI syllabus and the standard techniques built on it.' },
  { id: 'beyond', name: 'Beyond the IOI syllabus', stage: 'Seen in TOI tests', blurb: 'IOI and EGOI leave these out, but TOI selection has used them.' },
  { id: 'additional', name: 'Additional', stage: 'Codeforces and AtCoder', blurb: 'Not needed for TOI, IOI or EGOI. Codeforces and AtCoder use these often.' }
];

(function () {
  const T = [];
  const lines = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
  const add = (unit, id, title, sum, body, tip, res, probs, toi) =>
    T.push({ unit, id, title, sum, body: body.trim(), tip, res: lines(res), probs: lines(probs), toi });

  /* ---------------------------------------------------------------- basics */
  add('basics', 'first-programs', 'First programs: input, conditions and loops',
    'Read numbers, make a decision, repeat, and print the answer.',
    `Every contest program reads from standard input and writes to standard output, with nothing extra on the screen. Learn to read a known number of values, to choose with if and else, and to repeat with for and while. TOI's selection contests are written in C++, so start with C++ even if you already know Python.`,
    'An int in C++ holds about 2 billion. When you multiply or add up many values, use long long.',
    `us general/input-output
     us general/data-types
     oi lang/branch/
     oi lang/loop/`,
    `kt hello Hello World!
     cf 4A Watermelon
     cf 791A Bear and Big Brother
     cf 977A Wrong Subtraction
     cf 546A Soldier and Bananas
     cf 50A Domino piling
     ac abc086_a Product
     ac abc083_b Some Sums
     ac abc068_b Break Number
     ac abc162_b FizzBuzz Sum
     ac joig2021_a Konpeito ~800
     ac joig2022_a Piano Competition ~800
     ac joig2023_a Last Letter ~800`,
    'APCS 初級 covers input and output, arithmetic and logic, conditions and loops. TOI\'s 新手組 practice round starts with the same things.');

  add('basics', 'arrays-strings', 'Arrays, grids and strings',
    'Store many values, then walk through them in order.',
    `An array keeps a row of values under one name, a two-dimensional array keeps a grid, and a string is an array of characters. Most early problems are one careful loop over them: count something, find the largest, compare neighbours, or build a new string. Decide whether your indices start at 0 or at 1 and stay with it.`,
    'Reading past the end of an array often gives a wrong answer instead of a crash. Check the first and the last index by hand.',
    `us bronze/intro-ds
     oi lang/array/
     oi lang/csl/string/`,
    `cf 112A Petya and Strings
     cf 263A Beautiful Matrix
     cf 339A Helpful Maths
     cf 118A String Task
     cf 266A Stones on the Table
     ac abc085_b Kagami Mochi
     ac abc109_b Shiritori
     ac abc075_b Minesweeper
     ac abc107_b Grid Compression
     ac abc300_b Same Map in the RPG World
     tj 2188 字串解壓縮 ~900
     ac joig2024_a Three Consecutive ~800
     ac joig2021_b Scroll ~900
     ac joi2020_yo2_a Poster ~1100
     ac joig2025_b Poster 2 ~1300`,
    'APCS 中級 is arrays, characters and strings. TOI\'s 新手組 practice covers one-dimensional arrays and searching, then grids and strings.');

  add('basics', 'simulation', 'Simulation',
    'Do exactly what the statement says, carefully.',
    `Nothing clever is hidden here: keep the state in variables, apply each step in order, and print the result. The skill is translating prose into code without dropping a case. Name your state after the words in the statement and the bugs become easier to see.`,
    'If the number of steps can reach 10^9, simulating is the trap. Look for a cycle or a formula.',
    `us bronze/simulation
     oi basic/simulate/`,
    `ac arc089_a Traveling
     kt bela Bela
     cs 1069 Repetitions ~800
     cs 1070 Permutations ~900
     cs 1071 Number Spiral ~1100
     ac joi2021_yo2_a Round Sugoroku ~1100
     oz EGOI24_infiniterace2 Infinite Race ~1200
     tj 2361 6174 (black hole number) ~1400
     oz EGOI22_subsetmex Subset Mex ~1500`,
    'APCS 中級 includes simulating a process (流程模擬). 初選 2024 opened with a simulation (black hole number).');


  /* ------------------------------------------------------------ techniques */
  add('techniques', 'time-complexity', 'Time complexity',
    'Work out whether an idea is fast enough before you write it.',
    `A judge runs very roughly 10^8 simple operations per second. Read the constraints first: they tell you which complexity the author had in mind. With n up to 5,000 an O(n²) loop is fine; with n up to 200,000 you need O(n log n) or better.`,
    'Overflow is the other thing constraints warn you about. A sum of 200,000 values of size 10^9 needs a 64-bit integer.',
    `us bronze/time-comp
     cph 2
     oi basic/complexity/`,
    `cs 1068 Weird Algorithm ~800
     cs 1083 Missing Number ~800
     cs 1094 Increasing Array ~800
     cf 702A Maximum Increase
     ac abc134_c Exception Handling
     ac abc057_c Digits in Multiplication
     ac joi2022ho_a Intercastellar ~1300
     oz EGOI26_cakes Cakes ~1700`,
    'APCS 高級 expects basic complexity analysis (基礎複雜度分析).');

  add('techniques', 'complete-search', 'Complete search',
    'Try every candidate, then argue that there are few enough.',
    `Loop over all pairs, all subsets or all permutations and check each one. Subsets of up to about 20 items fit in a bitmask loop, permutations stop at about 10. Often fixing one variable determines the rest, which removes a whole nested loop.`,
    'Prune inside the recursion rather than checking at the bottom. It is often the difference between passing and timing out.',
    `us bronze/intro-complete
     us bronze/complete-rec
     cph 5
     oi search/backtracking/
     oi basic/enumerate/`,
    `cf 1500A Going Home
     cs 1622 Creating Strings
     cs 1623 Apple Division
     cs 1624 Chessboard and Queens
     ac abc147_c HonestOrUnkind2
     ac abc119_c Synthetic Kadomatsu
     ac abc128_c Switches
     tj 2246 迷宮入口 ~1200
     ac joi2022_yo2_c Land Division ~1400
     cf 1192C Cubeword ~2000`,
    'APCS 中高級 lists enumeration (枚舉). The first subtasks of 初選 tasks usually accept it, as in 2022 (entrance).');

  add('techniques', 'recursion', 'Recursion and backtracking',
    'Let a function call itself on a smaller version of the problem.',
    `Write the smallest case first, then assume the function already works for smaller inputs and use it. Backtracking builds a candidate one choice at a time, and undoes the choice before it tries the next one. That lists every subset, permutation or path without needing one nested loop per choice.`,
    'Whatever you change before the recursive call, change back after it. Most backtracking bugs are a missing undo.',
    `us bronze/complete-rec
     cph 5
     oi search/backtracking/
     oi search/dfs/`,
    `cs 2165 Tower of Hanoi
     cs 1625 Grid Path Description ~1900
     ac abc161_d Lunlun Number
     ac abc115_d Christmas
     ac arc061_a Many Formulas
     tj 2051 化學元素分析 (Chemical Analysis) ~1500
     oz CEOI18_toy Toys ~1600
     ac joi2020_yo2_e Rock-Scissors-Paper Expression ~1800
     oz CEOI22_homework Homework ~2000
     tj 1978 邀請函 (Invitation) ~2200`,
    'APCS 中高級 lists functions and recursion. TOI\'s 潛力組 practice needs it for trees and DFS.');

  add('techniques', 'sorting', 'Sorting and comparators',
    'Put things in the right order and the answer often falls out.',
    `Sorting costs O(n log n) and turns "find something that fits" into "look at the neighbour". Learn to sort by a custom key, to sort indices instead of values, and to break ties on purpose.`,
    'A comparator must be strict: return false for equal elements, otherwise C++ std::sort can crash.',
    `us bronze/intro-sorting
     us silver/sorting-custom
     cph 3
     oi basic/stl-sort/`,
    `cf 1012A Photo of The Sky
     cs 1090 Ferris Wheel
     cs 1074 Stick Lengths
     cs 1629 Movie Festival
     cs 2183 Missing Coin Sum
     ac abc131_d Megalomania
     tj 2193 原始人排序 ~1000
     ac joi2018ho_a Stove ~1000
     ac joig2024_b Dance ~1000
     tj 2455 連序 (k1s) ~1100
     tj 2330 房屋推薦 (house) ~1300
     ac joi2020ho_a Just Long Neckties ~1300
     ac joi2024ho_a Room Temperature ~1300
     ac joi2018ho_b Art Exhibition ~1500`,
    'First topic of TOI\'s 潛力組 practice. 初選 2021 (原始人排序), 2023 (house) and 2025 (k1s) each open with sorting by a custom key.');

  add('techniques', 'sets-maps', 'Sets and maps',
    'Answer "have I seen this before?" in about one step.',
    `A set stores distinct values and a map attaches data to each one. The classic move is to scan left to right and ask the map about everything already seen: rearrange the condition so that one side depends only on i and the other only on j.`,
    'Codeforces has a hacking phase, and C++ unordered_map with the default hash gets hacked. Use map, or add a random seed.',
    `us bronze/intro-sets
     us gold/intro-sorted-sets
     cph 4
     oi ds/hash/`,
    `cf 1690G Count the Trains
     cs 1640 Sum of Two Values
     cs 1091 Concert Tickets
     cs 1163 Traffic Lights
     cs 2216 Collecting Numbers
     oz EGOI23_inflation Inflation ~1300
     oz EGOI24_circlepassing Circle Passing ~1500
     ac joi2023ho_a Stone Arranging 2 ~1600
     oz EGOI26_foxfamilies Fox Families ~2000`,
    '初選 2022 (entrance) and 2024 (black hole number) both use a map in the official solution.');

  add('techniques', 'prefix-sums', 'Prefix sums',
    'Preprocess once, then answer any range sum instantly.',
    `Store p[i] = a[1] + … + a[i]. The sum of a range is p[r] − p[l−1]. Run the idea backwards to get a difference array, which applies many range additions and rebuilds the values at the end. Combined with a map, prefix sums count subarrays that have a given sum.`,
    'Use indices from 1 with p[0] = 0 and the off-by-one errors disappear.',
    `us silver/prefix-sums
     us silver/more-prefix-sums
     cph 9
     oi basic/prefix-sum/`,
    `ac agc015_c Nuske vs Phantom Thnook
     cf 1648B Integral Array
     cf 1826D Running Miles
     cs 1652 Forest Queries ~1200
     cs 1661 Subarray Sums II
     cs 1662 Subarray Divisibility
     cs 1643 Maximum Subarray Sum
     ac joi2019ho_a Bitaro the Brave ~1200
     ac joi2026_semifinal_b Jeweler ~1200
     ac joi2016ho_b Collecting Stamps 2 ~1200
     ac joi2021ho_a Growing Vegetables is Fun 4 ~1500
     oz IOI21_dna Mutating DNA ~1600
     ac joi2017ho_a Foehn Phenomena ~1700
     oz CEOI18_lot Lottery ~2100`,
    '初選 2023 (game) uses prefix sums around a cycle.');

  add('techniques', 'binary-search', 'Binary search',
    'Search the answer itself, not only a sorted array.',
    `If a value x works and every larger x works too, you can binary search for the smallest one that works. That turns an optimisation problem into a yes/no check, which is usually much easier to write.`,
    'Keep the invariant "lo fails, hi works" and loop while hi − lo > 1. It never loops forever.',
    `us silver/binary-search
     cph 3
     oi basic/binary/
     cpa num_methods/binary_search`,
    `ac abc149_e Handshake
     cf 1486D Max Median
     cs 1620 Factory Machines
     cs 1085 Array Division
     ac abc144_e Gluttony
     ac joi2021_yo2_d Safety Inspection ~1400
     ac joig2024_d Many Digits ~1400
     oz CEOI17_sure Sure Bet ~1500
     ac joi2022ho_b Self Study ~1500
     ac joi2021ho_b Snowball ~1700
     tj 2331 裁員風暴 (storm) ~1700
     ac joi2017ho_c Kingdom of JOIOI ~2000
     oz CEOI24_sprinklers Sprinklers ~2300`,
    'APCS 中高級 names binary search. 初選 2021 (掃地機器人), 2023 (storm) and 2023 (road) all search for the answer.');

  add('techniques', 'two-pointers', 'Two pointers and sliding windows',
    'Two indices that only move forward, for O(n) in total.',
    `If making a window longer can only break the condition, and making it shorter can only fix it, you never need to move a pointer backwards. Extend the right end one step at a time and pull the left end up until the window is valid again.`,
    'Check monotonicity first. With negative numbers, "sum at most k" is no longer safe for two pointers.',
    `us silver/two-pointers
     us gold/sliding-window
     cph 8
     oi misc/two-pointer/`,
    `cf 853B Jury Meeting
     cs 1660 Subarray Sums I
     cs 1641 Sum of Three Values
     cs 2428 Distinct Values Subarrays II
     cs 1141 Playlist
     ac arc098_b Xor Sum 2
     oz BOI18_dna Martian DNA ~1500
     oz EGOI25_giftboxes Gift Boxes ~1500
     tj 2457 疊加最大值 (Accumulated Max) ~1700
     oz IOI16_molecules Detecting Molecules ~1800
     ac joi2025ho_b Bitaro the Brave 2 ~1800`,
    '初選 2023 (storm) counts pairs with two pointers. 2025 (acmax) asks about every window of a fixed length.');

  add('techniques', 'greedy', 'Greedy',
    'Take the best-looking option, once you can explain why it is safe.',
    `A greedy works when any optimal solution can be changed to include your choice without getting worse. That exchange argument is also how you find the right sort order: compare two adjacent items and ask when swapping them helps.`,
    'Test a greedy idea against a brute force on tiny random inputs before you trust it.',
    `us bronze/intro-greedy
     us silver/greedy-sorting
     cph 6
     oi basic/greedy/`,
    `ac agc018_c Coins
     cf 865D Buy Low Sell High
     cs 1630 Tasks and Deadlines
     cs 1632 Movie Festival II
     cs 1073 Towers
     ac joi2019ho_b Exhibition ~1500
     ac joi2023ho_b Advertisement 2 ~1700
     oz IOI26_tiling Tiling Game ~1700
     oz EGOI24_bikeparking Bikeparking ~1800
     tj 2194 掃地機器人 ~2000
     ac joisc2022_f Team Contest ~2000
     ac joi2019ho_d Coin Collecting ~2200
     ac joisc2016_f トイレ ~2300`,
    'APCS 高級 and the first round of 潛力組 practice. 初選 2021 (掃地機器人) is a greedy with a priority queue.');

  add('techniques', 'stacks', 'Stacks, queues and monotonic stacks',
    'Last in first out, first in first out, and the O(n) tricks built on them.',
    `A stack matches brackets and a queue serves things in the order they came. A monotonic stack keeps only elements that can still matter: before pushing, pop everything the new value makes useless. What remains on top is the nearest element that beats it. A double-ended queue does the same for a moving window and gives its minimum or maximum in O(1) per step.`,
    'To sum the minimum over all subarrays, find how far each element stays the minimum on both sides. Make one side strict so ties count once.',
    `us gold/stacks
     cph 8
     oi ds/monotonic-stack/
     cpa data_structures/stack_queue_modification
     oi ds/queue/
     us gold/sliding-window`,
    `cf 875D High Cry
     cf 1482E Skyline Photo
     cf 1407D Discrete Centrifugal Jumps
     cs 1645 Nearest Smaller Values
     cs 1142 Advertisement
     ac joi2022_yo2_a Library 2 ~1100
     cf 1402A Fancy Fence
     bj 25302 Alien Cactus ~2300
     oz CEOI22_parking Parking ~2500`,
    'APCS 中高級 lists queues and stacks, and so does the second round of 潛力組 practice. 初選 2023 (game) can use a deque.');

  add('techniques', 'trees', 'Trees: depth, size and diameter',
    'A connected graph with no cycles, and exactly one path between any two vertices.',
    `A tree with n vertices has n − 1 edges. Pick a root and one DFS gives every vertex its parent, its depth and the size of its subtree. For the diameter, walk from any vertex to the farthest one, then from there to the farthest again. That trick needs edge weights that are not negative.`,
    'Pass the parent into the DFS and skip it. A tree needs no visited array.',
    `us silver/intro-tree
     cph 14
     oi graph/tree-basic/
     oi graph/tree-diameter/`,
    `cf 1805D A Wide, Wide Graph
     cf 1294F Three Paths on a Tree
     cf 1336A Linova and Kingdom
     cs 1674 Subordinates
     cs 1131 Tree Diameter
     ac abc138_d Ki
     tj 2189 建設人工島 ~2000
     oz BOI17_catinatree Cat in a tree ~2000
     cf 1387B1 Village (Minimum)
     cf 1387B2 Village (Maximum)
     ac joi2019ho_e Unique Cities ~2500`,
    'APCS 中高級 has simple trees and 高級 has trees in general. 潛力組 practice puts them right after stacks and queues.');

  add('techniques', 'graph-traversal', 'Graph traversal',
    'Visit everything reachable with DFS or BFS.',
    `Store neighbours in adjacency lists and mark each vertex the first time you see it. One traversal in O(n + m) gives you connected components, a two-colouring if the graph is bipartite, and a spanning tree to reason about.`,
    'Recursion 200,000 deep overflows the stack in Python and Java, and sometimes in C++. Keep an iterative version ready.',
    `us silver/graph-traversal
     us bronze/intro-graphs
     cph 12
     oi graph/dfs/
     cpa graph/depth-first-search`,
    `cf 920E Connected Components?
     cf 862B Mahmoud and Ehab and the bipartiteness
     cs 1666 Building Roads
     cs 1667 Message Route
     cs 1668 Building Teams
     cs 1669 Round Trip
     oz BOI16_bosses Bosses ~1900
     cf 1387A Graph
     oz BOI25_tou Tour ~2200`,
    'APCS 中高級 names DFS, 高級 names graphs, and the third round of 潛力組 practice is DFS and BFS.');

  add('techniques', 'flood-fill', 'Grids and flood fill',
    'A grid is a graph whose edges you never have to store.',
    `Each cell has up to four neighbours. Flood fill finds regions; BFS from one cell, or from many at once, finds shortest distances when every step costs the same. A dx/dy array keeps the neighbour loop to one line.`,
    'Starting BFS with several sources in the queue gives the distance to the nearest source in a single pass.',
    `us silver/flood-fill
     us gold/unweighted-shortest-paths
     cph 12
     oi graph/bfs/
     cpa graph/breadth-first-search`,
    `cf 616C The Labyrinth
     cs 1193 Labyrinth
     cs 1194 Monsters
     ac agc033_a Darker and Darker
     ac abc176_d Wizard in Maze
     ac joi2022_yo2_b Carpet ~1400
     ac joi2023_yo2_c Painting ~1700
     ac joi2021_yo2_b Pancake ~1700
     oz CEOI24_toy Toy ~1900
     ac joig2024_e Name ~1900
     ac joisc2016_j 危険なスケート ~2200
     ac joi2023ho_c Maze ~2400`,
    'APCS 中高級 names the grid (網格) as its example of a simple graph.');

  add('techniques', 'divide-and-conquer', 'Divide and conquer',
    'Split the input, solve the halves, and pay only for what crosses the middle.',
    `Merge sort is the model: two recursive calls and a linear merge give O(n log n), and the merge step can count inversions on the way. For questions about all subarrays, solve the left half and the right half, then handle only the ones that cross the middle. Meet in the middle is a cousin: enumerate 2^20 states on each side instead of 2^40 in total.`,
    'If the crossing step is linear, the total is O(n log n). If it needs a sort, expect O(n log² n).',
    `us gold/meet-in-the-middle
     us plat/DC-SRQ
     oi basic/divide-and-conquer/
     oi search/bidirectional/
     cpa geometry/nearest_points`,
    `cs 1628 Meet in the Middle
     cs 2194 Minimum Euclidean Distance
     cf 448C Painting Fence
     cf 888E Maximum Subsequence
     kt ultraquicksort Ultra-QuickSort
     oz IOI16_messy Unscrambling a Messy Bug ~2200
     oz CEOI16_match Match ~2500
     ac joisc2016_e サンドイッチ ~2500
     ac joisc2022_j Super Dango Maker ~2500`,
    'APCS 高級 (分治法) and the third round of 潛力組 practice.');

  add('techniques', 'intro-dp', 'Introduction to DP',
    'Solve each subproblem once and build upwards.',
    `Define a state in one sentence, such as "the best score using the first i items". Then ask what the last decision was; each option points to a smaller state. If you can say both out loud, the code is a short loop.`,
    'If the recurrence needs information the state does not hold, add a dimension to the state. Do not patch the transition.',
    `us gold/intro-dp
     cph 7
     oi dp/basic/
     cpa dynamic_programming/intro-to-dp`,
    `cf 1012C Hills
     ac dp_a Frog 1 ~900
     ac dp_c Vacation ~1000
     cs 1634 Minimizing Coins ~1200
     cs 1746 Array Description
     cs 2413 Counting Towers
     cs 1140 Projects
     ac joig2024_c Seats 2 ~1100
     ac joi2016ho_a Oranges ~1400
     tj 2247 打鍵盤 ~1400
     ac joigsp2024_a Together ~1400
     bj 33319 Bridge Repairs ~1600
     oz EGOI23_candy Candy ~1800
     ac joi2019ho_c Growing Vegetables is Fun 3 ~2000
     ac joisc2019_h Lamps ~2100
     ac joisc2020_a Building 4 ~2200`,
    'APCS 高級 (動態規畫) and the third round of 潛力組 practice. 初選 2022 (keyboard) and 2024 (steps) are DP tasks.');


  /* ------------------------------------------------------------- selection */
  add('selection', 'bitwise', 'Bit manipulation',
    'Treat each bit as its own small problem.',
    `AND, OR and XOR never carry between positions, so many problems split into 30 independent questions, one per bit. For maximum or minimum values, decide the bits from the top down: one higher bit outweighs all the lower ones together.`,
    'a + b = (a xor b) + 2(a and b). A surprising number of problems reduce to this identity.',
    `us silver/intro-bitwise
     cph 10
     oi math/bit/
     cpa algebra/bit-manipulation`,
    `cf 1285D Dr. Evil Underscores
     cs 1146 Counting Bits ~1600
     cs 1655 Maximum Xor Subarray ~1800
     ac abc147_d Xor Sum 4
     ac abc117_d XXOR
     ac abc261_e Many Operations
     cf 1322B Present`,
    '初選 2021 (原始人排序) sorts by the number of 1 bits, and 2025 (k1s) by the longest run of them.');

  add('selection', 'heaps', 'Priority queues',
    'Always have the smallest or largest item at hand.',
    `A heap gives you the extreme element in O(1) and inserts or removes in O(log n). It powers "process the most urgent item next" greedies, and the undo trick: accept everything, then throw out the worst choice when a constraint breaks.`,
    'C++ priority_queue is a max-heap and Python heapq is a min-heap. Negate the key to flip either one.',
    `us silver/priority-queues
     cph 4
     oi ds/binary-heap/`,
    `ac arc098_c Range Minimum Queries
     cf 1428E Carrots for Rabbits
     cf 1526C2 Potions (Hard Version)
     cf 853A Planning
     cs 1076 Sliding Window Median
     ac abc249_f Ignore Operations
     ac joigsp2025_i Tea Party ~1500
     oz BOI19_olympiads Olympiads ~2200
     ac joisc2018_j Candies ~2200
     oz BOI24_jobs Jobs ~2400
     ac joisc2021_e Road Construction ~2400`,
    '初選 2021 (掃地機器人) and 2023 (storm).');

  add('selection', 'knapsack', 'Knapsack',
    'Choose items under a budget.',
    `Let dp[w] be the best value with total weight w. Looping w downwards uses each item once; looping upwards allows repeats. If weights are huge but values are small, swap the roles and store the least weight that reaches each value.`,
    'For "which sums are reachable?", a bitset makes the loop about 64 times faster.',
    `us gold/knapsack
     cph 7
     oi dp/knapsack/basic/
     cpa dynamic_programming/knapsack`,
    `cf 1458B Glass Half Spilled
     ac dp_d Knapsack 1 ~1200
     ac dp_e Knapsack 2 ~1400
     cs 1158 Book Shop
     cs 1745 Money Sums
     ac joigsp2024_f Increase Chocolates ~1500
     tj 2363 大步小步向前走 (steps) ~1800
     ac joi2026_semifinal_c Clothes ~1800
     oz NOI18_knapsack Knapsack ~1900
     oz CEOI18_clo Cloud Computing ~2000
     oz BOI19_kitchen Kitchen ~2100
     ac joi2022ho_c Let's Win the Election ~2200
     oz BOI22_vault Uplifting Excursion ~2800`,
    '初選 2024 (steps) is close to coin change. A 2021 選訓營 mock (breadboard) ends in a knapsack.');

  add('selection', 'grid-dp', 'DP on grids',
    'Count or optimise paths that move in fixed directions.',
    `When you may only move right and down, every cell depends on the cell above and the cell to the left. The same table supports counting paths, collecting the most value, and meeting in the middle from both corners.`,
    'With few obstacles on an enormous grid, run the DP over the obstacles and count free paths with binomials.',
    `us gold/paths-grids
     cph 7
     oi dp/basic/`,
    `cf 1214D Treasure Island
     cf 1225E Rock Is Push
     ac dp_h Grid 1 ~1000
     cf 559C Gerald and Giant Chess
     cs 2181 Counting Tilings
     ac abc311_e Defect-free Squares
     tj 2458 同色樓梯和雙色樓梯 (stair) ~1800
     ac joi2018ho_c Dango Maker ~1900
     ac joisc2018_c Tents ~2100
     oz IOI22_fish Catfish Farm ~2500`,
    '初選 2025 (stair) counts shapes on a 4000 by 4000 grid.');

  add('selection', 'lis-lcs', 'Subsequences: LIS and LCS',
    'Two classics that hide inside many other problems.',
    `The longest increasing subsequence takes O(n log n): keep the smallest possible tail for each length and binary search where the next value goes. The longest common subsequence compares two prefixes at a time in O(nm).`,
    'If one of the two sequences is a permutation, LCS turns into LIS.',
    `us gold/lis
     cph 7
     oi dp/basic/
     cpa dynamic_programming/longest_increasing_subsequence`,
    `ac dp_f LCS ~1400
     cf 1446B Catching Cheaters
     cs 1145 Increasing Subsequence
     cs 1639 Edit Distance
     ac abc134_e Sequence Decomposing
     tj 2195 粉刷護欄 ~1900
     oz LMIO19_triusis Rabbit Carrot ~2000
     oz CEOI18_glo Global Warming ~2100
     oz JOI21_financial Financial Report ~2200
     ac joisc2016_a マトリョーシカ人形 ~2400`,
    '初選 2021 (粉刷護欄) is a longest increasing subsequence in disguise.');

  add('selection', 'tree-dp', 'Tree DP and rerooting',
    'Combine the answers of children into the answer for a parent.',
    `Root the tree, solve each subtree, then merge upwards. When the question asks for an answer at every vertex, reroot: a second pass moves the root across an edge and updates the answer in O(1).`,
    'For the diameter, run BFS from any vertex, then again from the farthest vertex found.',
    `us gold/dp-trees
     us gold/all-roots
     cph 14
     oi dp/tree/`,
    `ac dp_p Independent Set ~1500
     ac dp_v Subtree ~2200
     cf 337D Book of Evil
     cs 1130 Tree Matching
     cs 1133 Tree Distances II
     tj 2248 共享自行車 ~1800
     bj 31286 Railway 2 ~1900
     oz BOI21_xanadu The Xana coup ~2000
     oz JOI20_power Power Plant ~2100
     oz CEOI17_chase Chase ~2200
     oz BOI23_minequake Minequake ~2200
     oz IOI22_circuit Digital Circuit ~2400
     ac joi2023ho_d Cat Exercise ~2300
     cf 1402C Star Trek`,
    '初選 2022 (bike) and 2023 (game).');

  add('selection', 'range-dp', 'Range DP',
    'Solve every interval from its smaller pieces.',
    `Let dp[l][r] be the answer for the segment from l to r. Either remove an element from one end, or pick a split point. Fill the table in order of length so that every smaller interval is ready when you need it.`,
    'O(n³) with n = 500 is only about 20 million steps, because l ≤ k ≤ r removes a factor of six.',
    `us gold/dp-ranges
     oi dp/interval/`,
    `ac dp_l Deque ~1700
     ac dp_n Slimes ~1700
     cf 149D Coloring Brackets
     cf 1132F Clear the String
     cs 1097 Removal Game
     ac joi2020ho_c Collecting Stamps 3 ~2000
     bj 25300 Broadcasting Stations ~2400
     ac joisc2022_d Copy and Paste 3 ~2500`,
    'A middle subtask of a 2021 選訓營 mock (pairing) is a range DP.');

  add('selection', 'bitmask-dp', 'Bitmask DP',
    'Let one integer remember which items are used.',
    `With at most about 20 items, a subset fits in an integer and dp[mask] can describe everything that matters about the past. Add the last item to the state when order matters, as in travelling salesman problems.`,
    'Looping over every submask of every mask costs 3^n, not 4^n: for (s = m; s; s = (s − 1) & m).',
    `us gold/dp-bitmasks
     cph 10
     oi dp/state/
     cpa algebra/all-submasks`,
    `cf 1316E Team Building
     ac dp_o Matching ~1800
     ac dp_u Grouping ~1900
     cf 1215E Marbles
     cs 1690 Hamiltonian Flights
     cs 1653 Elevator Rides
     oz BOI18_paths Paths ~1900
     tj 2250 間諜 ~2200
     bj 35345 Fifty Thousand Sauces ~2200
     oz BOI16_cities Cities ~2300
     ac joisp2023_e Council ~2400
     ac joi2018ho_e Snake Escaping ~2300
     oz BOI22_passes Boarding Passes ~2400
     ac joi2025ho_d Just Long Neckties 2 ~2400
     cf 1193A Amusement Park ~2500`,
    'The first subtask of 初選 2022 (spy) is a DP over subsets.');

  add('selection', 'digit-dp', 'Digit DP',
    'Count numbers up to N that have some property.',
    `Build the number from the most significant digit. Track whether the prefix still equals the prefix of N, plus whatever the property needs, such as a digit sum or a remainder. Subtract two counts to answer a range.`,
    'Leading zeros matter when the property concerns digits. Track whether the number has started.',
    `us gold/digit-dp
     oi dp/number/`,
    `cf 55D Beautiful numbers
     ac abc154_e Almost Everywhere Zero
     ac dp_s Digit Sum ~1700
     ac abc135_d Digits Parade
     ac abc208_e Digit Products
     ac abc406_e Popcount Sum 3
     cs 2220 Counting Numbers
     cf 628D Magic Numbers
     tj 2249 2022 ~2200`,
    '初選 2022 (the task called 2022) and a 2021 選訓營 mock (multiple) both build the k-th valid number digit by digit from a DP table.');

  add('selection', 'dsu', 'Disjoint set union',
    'Merge groups and ask whether two things belong together.',
    `Each group is a tree with a representative at the root. With path compression and union by size, every operation is effectively constant time. DSU only merges, so when a problem deletes edges, read the queries backwards.`,
    'Store extra data such as size, minimum or sum at the root, and combine it when you merge.',
    `us gold/dsu
     cph 15
     oi ds/dsu/
     cpa data_structures/disjoint_set_union`,
    `cf 1444C Team-Building
     cf 1039C Network Safety
     cf 1131F Asya And Kittens
     cs 1676 Road Construction
     cs 2101 New Roads Queries
     ac abc328_f Good Set Query
     ac joi2022_yo2_e Trade Plan ~1700
     oz IOI20_supertrees Connecting Supertrees ~1900
     cf 1012B Chemical table
     oz EGOI23_ppp PPP ~2000
     oz BOI16_park Park ~2200
     oz BOI22_island Stranded Far From Home ~2300
     ac joisc2020_e Making Friends on Joitter is Fun ~2400
     cf 1386C Joker`,
    '初選 2023 (road).');

  add('selection', 'mst', 'Minimum spanning trees',
    'Connect everything as cheaply as possible.',
    `Kruskal sorts the edges and adds each one that joins two different components. The resulting tree also minimises the largest edge on the path between any two vertices, which many problems quietly rely on.`,
    'If each vertex can also be activated on its own for a price, add a virtual vertex with those prices as edges.',
    `us gold/mst
     cph 15
     oi graph/mst/
     cpa graph/mst_kruskal_with_dsu`,
    `cf 875F Royal Questions
     cf 1108F MST Unification
     cf 1245D Shichikuji and Power Grid
     cf 609E Minimum spanning tree for each edge
     cs 1675 Road Reparation
     ac arc076_b Built?
     ac joigsp2025_f Japan Emerges ~1900
     tj 2334 公路 (road) ~2200
     tj 2459 巡視農場 (route) ~2200
     oz COCI17_sirni Sirni ~2200
     oz APIO20_swap Swapping Cities ~2400
     ac joi2025ho_c Mi Teleférico ~2400
     oz EGOI25_windturbines Wind Turbines ~2500
     ac joisp2025_c Bitaro's Travel 2 ~2500`,
    '初選 2023 (road) and 2025 (route). 2024 (habitat distribution) starts from any spanning tree.');

  add('selection', 'shortest-paths', 'Shortest paths',
    'Dijkstra, Bellman-Ford and Floyd-Warshall, and when to use each.',
    `Dijkstra handles non-negative weights in O(m log n). Bellman-Ford accepts negative edges and detects negative cycles. Floyd-Warshall gives all pairs in O(n³). If a state needs extra information, such as a coupon already used, make it part of the vertex.`,
    'When edges cost only 0 or 1, use a deque instead of a heap: push zero-cost moves to the front.',
    `us gold/shortest-paths
     cph 13
     oi graph/shortest-path/
     cpa graph/dijkstra
     cpa graph/01_bfs`,
    `ac arc090_c Avoiding Collision
     ac arc084_b Small Multiple
     cf 1063B Labyrinth
     cs 1195 Flight Discount
     cs 1202 Investigation
     cs 1196 Flight Routes
     cs 1673 High Score
     ac joi2024ho_b Construction Project 2 ~1800
     ac joi2020_yo2_d Tenkey ~1800
     ac joi2018ho_d Commuter Pass ~1900
     ac joi2016ho_c Train Fare ~2000
     ac joi2017ho_d Soccer ~2200
     ac joi2021ho_d Robot ~2200
     ac joi2020ho_d Olympic Bus ~2200
     oz APIO23_cyberland Cyberland ~2200
     oz APIO17_merchant Travelling Merchant ~2300
     ac joisp2023_c Passport ~2400
     ac joisc2020_q Treatment Project ~2600`,
    'A 2021 選訓營 mock (shortcut) starts from all-pairs shortest paths.');

  add('selection', 'toposort', 'Topological sort',
    'Order tasks so that every dependency comes first.',
    `Repeatedly remove a vertex with no incoming edges. If you get stuck before the end, there is a cycle. The order you produce is exactly the order in which a DP over a directed acyclic graph should run.`,
    'For the lexicographically smallest order, replace the queue with a min-heap.',
    `us gold/toposort
     cph 16
     oi graph/topo/
     cpa graph/topological-sort`,
    `cf 1476E Pattern Matching
     cf 1679D Toss a Coin to Your Graph...
     cf 825E Minimal Labels
     cf 510C Fox And Names
     cf 1385E Directing Edges
     cf 919D Substring
     cs 1680 Longest Flight Route
     cs 1681 Game Routes
     cs 1757 Course Schedule II ~1900
     ac dp_g Longest Path ~1300
     ac abc335_e Non-Decreasing Colorful Path
     ac joisc2022_a Jail ~2500`,
    'A 2021 選訓營 mock (cards) needs a cycle check in a directed graph.');

  add('selection', 'functional-graphs', 'Functional graphs and jump pointers',
    'Every vertex has exactly one way out, so every walk ends in a cycle.',
    `If each vertex points to one other vertex, each component is a single cycle with trees hanging off it. Walk until you repeat a vertex to find the cycle, then reduce a step count of 10^18 by its length. To answer many "where am I after k steps?" queries, store the jump of 2^j steps from every vertex and combine the jumps that make up k.`,
    'Keep the tail before the cycle separate from the cycle itself. Mixing the two is the usual off-by-one.',
    `us silver/func-graphs
     cph 16
     oi basic/binary-lifting/
     cpa others/tortoise_and_hare`,
    `cs 1750 Planets Queries I
     cs 1751 Planets Cycles
     cs 1160 Planets Queries II
     ac abc258_e Packing Potatoes
     ac arc060_c Tak and Hotels
     ac joi2020_yo2_c Digit Sum ~1500
     oz BOI18_polygon Love Polygon ~2100
     tj 2332 關卡地圖 (game) ~2100
     ac joisc2016_i 電報 ~2200
     ac joisc2021_m Worst Reporter 4 ~2600`,
    '初選 2023 (game) is about a connected graph with exactly one cycle.');

  add('selection', 'divisibility', 'Primes and divisors',
    'Factorise quickly and count what divides what.',
    `Trial division factorises n in O(√n). A sieve handles every number up to 10^7 at once. Looping over the multiples of every d up to n costs only O(n log n), which is often the intended solution when values are at most 10^6.`,
    'A number below 10^9 has at most 1,344 divisors, so looping over all divisors is almost always affordable.',
    `us gold/divisibility
     cph 21
     oi math/number-theory/sieve/
     oi math/number-theory/gcd/
     cpa algebra/sieve-of-eratosthenes`,
    `cf 1322C Instant Noodles
     cf 1349A Orac and LCM
     cf 1225D Power Products
     cf 1444A Division
     cs 1713 Counting Divisors ~1200
     cs 1081 Common Divisors ~1500
     oz APIO19_strange_device Strange Device ~2000
     oz BOI25_gcd Gingerbread ~2200
     oz BOI24_portal Portal ~2400`,
    'A 2021 選訓營 mock (paving) counts numbers by their small prime factors.');

  add('selection', 'fenwick', 'Fenwick trees',
    'Prefix sums that survive updates.',
    `A Fenwick tree supports point updates and prefix queries in O(log n) with about ten lines of code. Index it by value rather than by position and it counts "how many earlier elements are smaller", which solves inversions and many pair-counting problems.`,
    'If values reach 10^9 but there are only 200,000 of them, compress the coordinates first.',
    `us gold/PURS
     cph 9
     oi ds/fenwick/
     cpa data_structures/fenwick`,
    `cf 1648C Tyler and Strings
     kt fenwick Fenwick Tree
     cs 1749 List Removals
     cs 1144 Salary Queries
     cs 2169 Nested Ranges Count
     ac dp_q Flowers ~1800
     oz IOI19_shoes Arranging Shoes ~1800
     ac joisc2016_d 雇用計画 ~1800
     ac joigsp2025_j Radio Towers ~1800
     oz EGOI24_bouquet Bouquet ~1900
     ac joi2021ho_c Group Photo ~2200
     ac joisc2019_a Examination ~2300`,
    '初選 2024 (distance).');

  add('selection', 'segment-tree', 'Segment trees',
    'Any range query you can merge from two halves.',
    `Each node stores a summary of its range, and a query combines O(log n) of them. The only real design question is what to store so that two neighbours can be merged: a sum, a minimum with its count, or a full prefix/suffix/best tuple.`,
    'If the array never changes and the operation is min, max or gcd, a sparse table answers in O(1).',
    `us gold/PURS
     us plat/segtree-ext
     cph 9
     oi ds/seg/
     cpa data_structures/segment_tree
     cpa data_structures/sparse-table`,
    `cf 380C Sereja and Brackets
     cs 1649 Dynamic Range Minimum Queries
     cs 1143 Hotel Queries
     cs 1190 Subarray Sum Queries
     ac practice2_j Segment Tree ~1600
     tj 2055 直升機 (Helicopter) ~1500
     ac joig2025_c School Trip ~1900
     tj 2196 乘車時間 ~2100
     oz CEOI22_measures Measures ~2200
     bj 35341 Balanced Sequence ~2200
     oz JOI21_crossing Crossing ~2400
     oz JOI19_jumps Triple Jump ~2400
     ac joi2024ho_d Gift Exchange ~2500`,
    'A subtask of 初選 2021 (乘車時間).');

  add('selection', 'sweep-line', 'Sweep line and coordinate compression',
    'Move a line across the plane and only react when something changes.',
    `Turn each interval or rectangle into events such as "starts here" and "ends here", sort them, and keep a structure that describes the line's current position. With n objects only about 2n coordinates matter, so replace huge coordinates by their rank first. Pairing the sweep with a Fenwick or segment tree solves most counting problems in two dimensions.`,
    'Decide what happens when a start and an end share a coordinate, and build that order into the sort.',
    `us plat/sweep-line
     us silver/sorting-custom
     cph 30
     oi geometry/scanning/
     oi misc/discrete/`,
    `cf 853C Boredom
     cs 1619 Restaurant Customers
     cs 2168 Nested Ranges Check
     cs 1740 Intersection Points
     cs 1741 Area of Rectangles
     ac abc245_e Wrapping Chocolate
     tj 1976 區間的線段 (Rangehit) ~1800
     tj 2054 最大矩形涵蓋 (cover) ~2000
     tj 2362 奇巧方塊 (odd square) ~2100
     bj 22028 Lag ~2500
     ac joi2020ho_e Fire ~2500
     oz APIO19_street_lamps Street Lamps ~2600
     oz IOI21_candies Distributing Candies ~2700`,
    '初選 2024 (odd square) sweeps over events with coordinates up to 10^9.');

  add('selection', 'euler-tour', 'Euler tour technique',
    'Flatten a tree so that every subtree is a contiguous range.',
    `Number the vertices in DFS order. The subtree of v then occupies positions tin[v] to tout[v], and any range structure can answer subtree queries. For paths from the root, add at tin and subtract at tout.`,
    'Grouping vertices by depth, each sorted by tin, answers "how many descendants at depth d" with two binary searches.',
    `us gold/tree-euler
     cph 18
     oi graph/dfs/`,
    `cf 620E New Year Tree
     cf 570D Tree Requests
     cs 1137 Subtree Queries
     cs 1138 Path Queries
     ac abc202_e Count Descendants
     tj 2364 距離函數 (distance) ~2000
     oz IOI20_stations Stations ~2200
     oz EGOI24_teamcoding Team Coding ~2400`,
    '初選 2024 (distance) uses DFS entry and exit times.');

  add('selection', 'lca', 'LCA and binary lifting',
    'Jump up a tree in powers of two.',
    `Store the 2^k-th ancestor of every vertex. Any upward jump splits into O(log n) stored ones, and the lowest common ancestor follows by lifting both vertices together. Distances come from depth[u] + depth[v] − 2·depth[lca].`,
    'To add 1 to every edge on many paths, mark u and v with +1 and their LCA with −2, then sum over subtrees.',
    `us plat/binary-jump
     cph 18
     oi graph/lca/
     cpa graph/lca_binary_lifting`,
    `cf 1142B Lynyrd Skynyrd
     cf 191C Fools and Roads
     cs 1687 Company Queries I
     cs 1135 Distance Queries
     cs 1136 Counting Paths
     oz BOI24_fire Fire ~2000
     oz BOI17_railway Railway ~2200
     oz BOI19_valley Valley ~2300
     oz BOI22_events Event Hopping ~2300
     oz BOI17_toll Toll ~2400
     ac joi2022ho_d Railway Trip 2 ~2400
     oz APIO21_jumps Rainforest Jumps ~2500`,
    '初選 2021 (乘車時間) uses jumps by powers of two.');

  add('selection', 'bridges', 'Bridges and biconnectivity',
    'Find the edges and vertices a graph cannot afford to lose.',
    `During a DFS, low[v] is the earliest vertex that the subtree of v can reach with one back edge. If low[child] is later than v, the edge to that child is a bridge. Contract everything between the bridges and you are left with a tree.`,
    'With multi-edges, skip the parent edge by its id, not by the parent vertex.',
    `us adv/BCC-2CC
     oi graph/cut/
     oi graph/bcc/
     cpa graph/bridge-searching
     cpa graph/cutpoints`,
    `cf 1220E Tourism
     cf 118E Bertown roads
     cf 732F Tourist Reform
     cs 2076 Necessary Roads ~1800
     cs 2077 Necessary Cities ~1900
     oz CEOI17_oneway One-Way Streets ~2200
     oz APIO18_duathlon Duathlon ~2500
     ac joisc2019_k Mergers ~2500
     bj 25299 Oil-Producing Country ~2600`,
    '初選 2023 (road) asks when two vertices stop depending on a bridge.');

  add('selection', 'constructive', 'Constructive problems',
    'Output any object that satisfies the rules, and prove to yourself that it does.',
    `These tasks ask for an arrangement, not a number. Solve tiny cases by hand or with a brute force and look for a pattern that grows. Ask what must be true of every answer, such as a parity or a count, then build something that meets exactly that bound. Handle the small exceptions separately, because the pattern often starts only at size 4 or 5.`,
    'Write a checker before you submit. It takes ten lines and finds the broken small cases for you.',
    `us bronze/ad-hoc
     oi basic/construction/
     web http://toip2024.twpca.org/editorial/editorial.html | TOI 初選 2024 editorial (Chinese)`,
    `cf 1214E Petya and Construction Set
     cs 1092 Two Sets ~1300
     cs 3399 Raab Game I ~1500
     cf 1270E Divide Points
     ac agc032_b Balanced Neighbors
     ac arc108_c Keep Graph Connected
     ac agc035_b Even Degrees
     oz EGOI23_carnival Carnival ~1500
     tj 2456 煎餅攤 (pancake) ~1700
     oz EGOI25_stringproblem A String Problem ~1800
     tj 2365 棲息地分配 (habitat distribution) ~1900
     oz BOI26_distances Distances ~2100
     tj 2333 分子環 (molecule) ~2300
     oz BOI26_blocks Blocks ~2400
     ac joisp2024_l Table Tennis ~2600`,
    'Four papers in a row: 初選 2022 (spy), 2023 (molecule), 2024 (habitat distribution) and 2025 (pancake).');

  add('selection', 'partial-scores', 'Subtasks and partial scores',
    'Collect every point your ideas already earn.',
    `At TOI, IOI and EGOI each task is split into subtasks, and most medals are decided by partial scores. Read the limits of every subtask first. A small n invites a slow solution, and a special case such as "the tree is a line" often shows the idea behind the full one. Past TOI papers are linked below. The finals of the Japanese olympiad (JOI) and girls' olympiad (JOIG) are on AtCoder with their subtasks, which makes them good practice too. JOIG statements are in Japanese only, so use your browser's translator.`,
    'Write each subtask as its own function and choose between them by the limits. A broken full solution then cannot cost you points you already had.',
    `web https://codeforces.com/blog/entry/69100 | How E869120 won gold at IOI 2018 and 2019
     web https://stats.ioinformatics.org/tasks/ | Past IOI tasks and their results
     web https://oj.uz/problems/source/22 | Submit to past IOI tasks on oj.uz
     web https://egoi.org/ | EGOI home page
     web https://ioinformatics.org/page/syllabus/12 | The IOI syllabus
     web https://tpmso.k12ea.gov.tw/toi/index.php/tasks/ | TOI practice rounds: problems, solutions and slides (Chinese)
     web https://toip2025.twpca.org/ | TOI 初選 2025: problems, solutions and tests (Chinese)
     web http://toip2023.twpca.org/editorial/editorial.html | TOI 初選 2023 editorial (Chinese)
     web http://toip2022.twpca.org/editorial/editorial.html | TOI 初選 2022 editorial (Chinese)
     web http://toip2021.twpca.org/editorial/editorial.html | TOI 初選 2021 editorial (Chinese)
     web https://apcs.csie.ntnu.edu.tw/index.php/questionstypes/ | APCS scope by level (Chinese)`,
    `ac joig2021_d Exhibition 2 ~1200
     ac joig2022_d Strawberry 2 ~1300
     ac joig2021_e Parade ~1400
     ac joig2022_f Taxis 2 ~1700
     oz APIO20_paint Painting Walls ~2300
     oz IOI20_tickets Carnival Tickets ~2300
     oz IOI24_mosaic Mosaic ~2300
     oz IOI24_nile Nile ~2300
     oz IOI23_closing Closing Time ~2400
     oz IOI17_wiring Wiring ~2400
     oz IOI20_biscuits Packing Biscuits ~2500
     oz IOI19_split Split the Attractions ~2600
     oz APIO23_sequence Sequence ~2600`,
    'The 初選 papers score each task by subtask (子任務). The 選訓營 stages are scored mostly by mock contests, and APIO counts for 10% of the second stage.');


  /* ------------------------------------------------------------------ camp */
  add('camp', 'combinatorics', 'Combinatorics',
    'Count without listing.',
    `Pascal's triangle gives binomials up to a few thousand using only addition, which is all most olympiad tasks need. For larger n, precompute factorials and their inverses (see Modular arithmetic). Then look for a bijection: non-decreasing sequences are stars and bars, balanced brackets are Catalan numbers, and "at least one" is usually everything minus "none".`,
    'If you count something several times, count exactly how many times and divide, or fix a canonical representative.',
    `us gold/combo
     us plat/PIE
     cph 22
     oi math/combinatorics/combination/
     cpa combinatorics/binomial-coefficients
     cpa combinatorics/inclusion-exclusion`,
    `ac agc001_e BBQ Hard ~2600
     cf 1312D Count the Arrays
     cs 1715 Creating Strings II ~1500
     cs 1717 Christmas Party ~1700
     cs 2064 Bracket Sequences I ~1700
     ac abc171_f Strivore
     tj 2052 排列第幾個？ (Permutation) ~1900
     tj 1973 分群問題 (Partition) ~1900
     oz CEOI16_kangaroo Kangaroo ~2200
     oz EGOI22_legowall Lego Wall ~2300
     ac joisc2018_d Asceticism ~2400
     oz JOI16_skyscraper Skyscraper ~2500`,
    'Inclusion-exclusion (paving) and counting pairings (earthworm) in the 2021 選訓營 mocks. 初選 2018 (Permutation) asks for the rank of a word among its rearrangements.');

  add('camp', 'lazy-propagation', 'Lazy propagation',
    'Update whole ranges without touching every element.',
    `When an update covers a node completely, record it there and stop. Push the pending update down only when you later need a child. You need two rules: how an update changes a node's summary, and how two pending updates combine.`,
    'Order matters when you mix "assign" and "add". An assignment wipes out any pending addition.',
    `us plat/RURQ
     cph 28
     oi ds/seg/
     cpa data_structures/segment_tree`,
    `cf 438D The Child and Sequence
     cf 145E Lucky Queries
     cs 1735 Range Updates and Sums
     cs 1736 Polynomial Queries
     ac practice2_l Lazy Segment Tree ~2100
     tj 1974 十字射擊 (Cross) ~2200
     oz IZhO19_sortbooks Hedgehog Daniyar and Algorithms ~2300
     oz JOI18_bubblesort2 Bubble Sort 2 ~2500
     ac joisc2021_c Foodcourt ~2600`,
    'A 2017 選訓營 mock (Cross) picks the best horizontal and vertical line through weighted rectangles.');

  add('camp', 'games', 'Games: winning and losing positions',
    'Decide who wins when both players are perfect.',
    `A position is winning if some move leads to a losing one, and losing if every move leads to a winning one. Fill that in with DP or recursion from the end of the game. When positions are too many, print the small cases and look for the pattern. If both players collect points, store the best difference the player to move can reach.`,
    'Look for a mirroring strategy before you compute anything.',
    `us adv/game-theory
     cph 25`,
    `ac agc014_d Black and White Tree
     ac dp_k Stones ~1500
     cs 1729 Stick Game ~1400
     ac abc195_e Lucky 7 Battle
     ac abc278_g Generalized Subtraction Game
     tj 1971 撿豆豆 (Beans) ~1700
     oz IOI17_train Toy Train ~2500
     oz CEOI21_newspapers Newspapers ~2700`,
    'A 2021 選訓營 mock (stone) is a take-away game with a changing limit, and a 2017 mock (Beans) asks which pile sizes are lost for the player to move.');

  add('camp', 'interactive', 'Interactive problems',
    'Ask the judge questions and waste none of them.',
    `Your program prints a query, reads the reply, and decides what to ask next. Count how much each question can tell you: 20 yes/no answers separate about a million cases, so a limit near log n points to binary search. IOI sets regularly include interactive and communication tasks, where the score depends on how few queries you use.`,
    'Flush the output after every query, and write a small fake judge so that you can test at home.',
    `us adv/interactive
     oi contest/interaction/`,
    `cf 1063C Dwarves, Hats and Extrasensory Abilities
     cs 3112 Hidden Integer ~1000
     cs 3139 Hidden Permutation ~1700
     cs 3305 K-th Highest Score ~2000
     cs 3273 Colored Chairs ~1900
     oz APIO16_gap Gap ~1900
     oz BOI21_books A Difficult(y) Choice ~1900
     oz BOI22_art Art Collections ~1900
     oz EGOI25_darkride Dark Ride ~2000
     oz IOI18_combo Combo ~2000
     oz JOI18_xylophone Xylophone ~2000
     ac joisc2018_k Library ~2100
     ac joisp2024_k Island Hopping ~2200
     oz IOI17_prize The Big Prize ~2300
     oz CEOI16_icc ICC ~2400
     oz IOI22_insects Rarest Insects ~2500
     oz IOI23_longesttrip Longest Trip ~2700`,
    'A 2021 選訓營 mock (bacteria) is interactive and scores you by the number of queries.');

  add('camp', 'scc', 'Strongly connected components',
    'Collapse cycles so that a directed graph becomes a DAG.',
    `Vertices that can all reach each other form a component, and contracting the components leaves a directed acyclic graph. Most problems then become a DP or a count of sources and sinks on that graph. Kosaraju needs two DFS passes and is the easier one to remember; Tarjan needs one.`,
    'Tarjan finds components in reverse topological order, so no separate sort is needed.',
    `us adv/SCC
     cph 17
     oi graph/scc/
     cpa graph/strongly-connected-components`,
    `cf 1239D Catowice City
     cf 427C Checkposts
     cf 505D Mr. Kitayuta's Technology
     cf 894E Ralph and Mushrooms
     cs 1683 Planets and Kingdoms
     cs 1686 Coin Collector
     ac practice2_g SCC ~1900
     tj 1981 部落格 (Blog) ~2100`,
    'A 2017 選訓營 mock (Blog) contracts the components, then finds the longest path in what is left.');

  add('camp', 'euler-paths', 'Euler paths and circuits',
    'Walk along every edge exactly once.',
    `A connected graph has an Euler circuit when every degree is even, and an Euler path when exactly two are odd. In a directed graph compare in-degree with out-degree instead. Hierholzer's algorithm finds the route in linear time: walk until you are stuck, then splice in detours from vertices that still have unused edges.`,
    'Model the thing you use up as an edge, not a vertex. Dominoes and overlapping words turn into Euler paths that way.',
    `us adv/eulerian-tours
     cph 19
     oi graph/euler/
     cpa graph/euler_path`,
    `cf 1361C Johnny and Megan's Necklace
     cs 1691 Mail Delivery
     cs 1692 De Bruijn Sequence
     cs 1693 Teleporters Path
     cf 723E One-Way Reform
     cf 527E Data Center Drama
     ac abc286_g Unique Walk
     kt catenyms Catenyms
     oz CEOI23_balance Brought Down the Grading Server? ~2500
     oz IOI16_railroad Roller Coaster Railroad ~2600`,
    '');

  add('camp', 'tries', 'Tries',
    'A tree of prefixes, for words and for bits.',
    `Insert each string letter by letter so that shared prefixes share nodes. Treat integers as 30-letter binary strings and the same tree finds the value with the largest XOR against x: at each bit, take the opposite branch if it exists.`,
    'Store a counter on each node. It makes deletion easy and tells you how many strings share a prefix.',
    `cph 26
     oi string/trie/
     cpa string/aho_corasick`,
    `ac arc122_d XOR Game
     cf 888G Xor-MST
     cf 706D Vasiliy's Multiset
     cf 455B A Lot of Games
     cs 1731 Word Combinations ~1700
     oz COCI20_klasika Klasika ~2100
     oz JOI16_selling_rna Selling RNA Strands ~2200
     tj 2192 鋪地磚 ~2400`,
    '初選 2020 (鋪地磚) scores a string by the patterns it contains, which suits a DP over a trie with failure links.');

  add('camp', 'sqrt-decomposition', 'Square root decomposition and Mo',
    'Balance two slow parts until both are fast enough.',
    `Split the array into blocks of size √n and keep a summary per block. Mo's algorithm sorts offline queries by block so that moving from one range to the next costs O(√n) on average. All you supply is how to add and remove one element.`,
    'In Mo, sort the right ends in alternating directions for odd and even blocks. It halves the pointer movement.',
    `us plat/sqrt
     cph 27
     oi ds/decompose/
     oi misc/mo-algo-intro/
     cpa data_structures/sqrt_decomposition`,
    `cf 617E XOR and Favorite Number
     cf 375D Tree and Queries
     cf 13E Holes
     cs 1734 Distinct Values Queries
     ac abc335_f Hop Sugoroku
     oz BOI24_trains Trains ~2000
     ac joisc2018_h Bitaro's Party ~2300
     oz APIO19_bridges Bridges ~2600
     oz CEOI21_diversity Diversity ~2700`,
    '');

  add('camp', 'flows', 'Max flow and matching',
    'Turn an assignment problem into water in pipes.',
    `The maximum flow equals the minimum cut, and that equality is where the modelling power lives. Bipartite matching is the simplest case. The IOI syllabus stops at matching and Ford-Fulkerson, so learn those first; Dinic is the faster version that Codeforces and AtCoder expect.`,
    '"Choose projects, and pay for the tools they need" is a minimum cut. Learn to recognise it.',
    `us adv/max-flow
     us adv/min-cut
     cph 20
     oi graph/flow/max-flow/
     cpa graph/dinic
     cpa graph/kuhn_maximum_bipartite_matching
     oi graph/graph-matching/bigraph-match/
     cpa graph/edmonds_karp`,
    `ac arc085_c MUL
     cf 808F Card Game
     ac practice2_d Maxflow ~1900
     ac arc092_a 2D Plane 2N Points
     cf 546E Soldier and Traveling
     cf 1082G Petya and Graph
     cs 1696 School Dance
     cs 1694 Download Speed
     cs 1695 Police Chase
     ac abc205_f Grid and Tokens
     tj 2197 密室逃脫 ~2300`,
    '初選 2021 (密室逃脫): bipartite matching and minimum cut earn the first two subtasks.');

  add('camp', 'geometry', 'Computational geometry',
    'Cross products answer most of the questions.',
    `The sign of a cross product tells you whether you turn left or right, and its size is twice a triangle's area. Orientation tests, polygon area, point in polygon and the convex hull all build on it. Stay in integers for as long as the problem allows.`,
    'When you must use floating point, compare with a tolerance and avoid acos near ±1. Prefer atan2.',
    `us plat/geo-pri
     us plat/convex-hull
     cph 29
     oi geometry/2d/
     oi geometry/convex-hull/
     cpa geometry/basic-geometry
     cpa geometry/convex-hull`,
    `cf 1284E New Year and Castle Construction
     kt polygonarea Polygon Area
     cs 2190 Line Segment Intersection ~1700
     cs 2192 Point in Polygon ~1800
     cs 2193 Polygon Lattice Points ~1800
     cs 2195 Convex Hull ~1800
     tj 2191 質感測試 ~2100
     ac joisc2022_b Sightseeing in Kyoto ~2500
     oz JOI17_bulldozer Bulldozer ~2600
     cf 1402B Roads
     cf 1386B Mixture`,
    'Convex hulls (tangent) and moving polygons (spotlight) in the 2021 選訓營 mocks.');

  add('camp', 'dp-optimization', 'DP optimisations',
    'Speed up a correct but slow recurrence.',
    `If a transition is a minimum over lines, use the convex hull trick or a Li Chao tree. If the best split point only moves right as the index grows, use divide and conquer. Write the slow DP first: its shape tells you which one applies.`,
    'Print the optimal split points from a brute force. If they are monotone, divide and conquer is safe to try.',
    `us plat/convex-hull-trick
     us plat/DC-DP
     oi dp/opt/slope/
     oi dp/opt/quadrangle/
     cpa geometry/convex_hull_trick
     cpa dynamic_programming/divide-and-conquer-dp`,
    `ac dp_z Frog 3 ~2300
     cf 1083E The Fair Nut and Rectangles
     cf 868F Yet Another Minimization Problem
     cs 2085 Monster Game II
     cs 2086 Subarray Squares
     oz CEOI17_building Building Bridges ~2300
     oz NOI19_feast Feast ~2300
     oz CEOI16_popeala Popeala ~2500
     ac joisc2019_j Cake 3 ~2500
     ac joisc2017_g Long Distance Coach ~2600
     bj 27510 Taxi Trip ~2700
     oz IOI16_aliens Aliens ~2800`,
    '');

  add('camp', 'tree-decomposition', 'Heavy-light and centroid decomposition',
    'Break a tree into pieces that a path or a query can cross quickly.',
    `Heavy-light decomposition cuts the tree into chains so that any path crosses O(log n) of them; put the chains in a segment tree. Centroid decomposition removes the balancing vertex repeatedly, which suits questions about all paths or nearest marked vertices.`,
    'Rule of thumb: updates and queries on one path suggest heavy-light; counting over all paths suggests centroids.',
    `us plat/hld
     us plat/centroid
     oi graph/hld/
     oi graph/tree-divide/
     cpa graph/hld
     cpa graph/centroid_decomposition`,
    `cf 321C Ciel the Commander
     cf 342E Xenia and Tree
     cs 2080 Fixed-Length Paths I
     cs 2081 Fixed-Length Paths II
     ac abc294_g Distance Queries on a Tree
     cf 1403B Spring cleaning
     cf 1192B Dynamic Diameter ~2500
     ac joisc2020_j Capital City ~2500
     bj 31573 Virus ~2500
     oz BOI21_servers Inside information ~2500
     oz JOI18_catdog Cats or Dogs ~2700`,
    'The write-up of a 2021 選訓營 mock (cards) uses heavy paths.');

  add('camp', 'treaps', 'Treaps and balanced trees',
    'An ordered sequence you can cut, reverse and glue back together.',
    `A treap is a search tree whose random priorities keep it balanced. Two operations do all the work: split cuts it into the first k elements and the rest, and merge joins two trees. Store the subtree size to address elements by position, and add a lazy flag to reverse a whole range at once.`,
    'If you only need a sorted set with ranks, use a Fenwick tree over compressed values, or the C++ policy tree. Save the treap for sequences that move.',
    `us adv/treaps
     oi ds/treap/
     cpa data_structures/treap`,
    `cs 2072 Cut and Paste
     cs 2073 Substring Reversals
     cs 2074 Reversals and Sums
     cf 863D Yet Another Array Queries Problem
     cf 702F T-Shirts
     ac abc350_f Transpose
     oz CEOI22_abracadabra Abracadabra ~2400`,
    '');

  add('camp', 'persistent', 'Persistent data structures',
    'Keep every old version and pay only for what changed.',
    `Updating a segment tree touches O(log n) nodes. Copy those and share the rest, and every version stays queryable. Building one version per prefix of the array answers "k-th smallest in a range" by subtracting two versions.`,
    'If queries can be answered offline, sorting them and using one ordinary structure is usually simpler.',
    `us adv/persistent
     cph 28
     oi ds/persistent-seg/
     cpa data_structures/segment_tree`,
    `cf 484E Sign on Fence
     cf 840D Destiny
     cf 893F Subtree Minimum Query
     cs 1737 Range Queries and Copies
     ac abc339_g Smaller Sum
     cf 1403A The Potion of Great Power
     ac joisp2023_a Two Currencies ~2400
     oz JOI25_bubble Bubble Sort Machine ~2500
     oz IOI18_werewolf Werewolf ~2500`,
    '');


  /* ---------------------------------------------------------------- beyond */
  add('beyond', 'modular-arithmetic', 'Modular arithmetic and inverses',
    'Keep huge numbers small without losing the answer.',
    `Addition, subtraction and multiplication all work under a modulus. Division does not: multiply by the inverse instead, which for a prime p is a^(p−2). Fast exponentiation computes that power in O(log p).`,
    'After subtracting, add the modulus back. In C++ and Java, −1 % m is −1. The IOI syllabus includes everything here except division.',
    `us gold/modular
     cph 21
     oi math/number-theory/inverse/
     oi math/binary-exponentiation/
     cpa algebra/module-inverse`,
    `cf 1444B Divide and Sum
     cf 615D Multipliers
     cs 1095 Exponentiation ~1200
     cs 1712 Exponentiation II ~1500
     cs 2182 Divisor Analysis
     ac abc178_c Ubiquity
     ac abc156_d Bouquet
     ac abc293_e Geometric Progression
     tj 2190 銀河捷運 ~1700`,
    'Answers modulo 10^9 + 7 appear in the 2021 選訓營 mocks (bacteria, earthworm).');

  add('beyond', 'probability', 'Probability and expected value',
    'Add up small expectations instead of enumerating outcomes.',
    `Expectation is linear even when events depend on each other, so split a total into indicators and add their probabilities. For processes, let the state be the current situation and take a weighted average over the next step.`,
    'A state that can return to itself needs algebra: move the self-loop term to the left side before dividing.',
    `cph 24
     oi math/probability/exp-var/
     oi dp/probability/`,
    `ac dp_i Coins ~1400
     ac dp_j Sushi ~1900
     cf 148D Bag of mice
     cf 768D Jon and Orbs
     cf 601C Kleofáš and the n-thlon
     cs 1727 Candy Lottery ~1500
     cs 1728 Inversion Probability ~1700
     ac abc275_e Sugoroku 4
     ac abc263_e Sugoroku 3
     ac abc382_e Expansion Packs`,
    'A 2021 選訓營 mock (production) minimises an expected time.');

  add('beyond', 'matrix-exponentiation', 'Matrix exponentiation',
    'Run a linear recurrence for 10^18 steps.',
    `If the next state is a fixed linear combination of the current one, write it as a matrix and raise the matrix to the n-th power by repeated squaring. Entry (i, j) of A^k also counts the walks of length k from i to j.`,
    'The idea also works with (min, +) in place of (+, ×), which gives shortest walks with exactly k edges.',
    `us plat/matrix-expo
     cph 23
     oi math/linear-algebra/matrix/
     cpa algebra/binary-exp`,
    `ac dp_r Walk ~1800
     cf 691E Xor-sequences
     cf 821E Okabe and El Psy Kongroo
     cs 1722 Fibonacci Numbers ~1500
     cs 1723 Graph Paths I ~1700
     cs 1724 Graph Paths II ~1900
     ac abc236_g Good Vertices
     ac abc256_g Black and White Stones
     tj 2053 費氏數列 (Fibonacci) ~1700`,
    '初選 2018 (Fibonacci) asks for a term up to 10^9 steps ahead, and a 2021 選訓營 mock (bacteria) up to 10^18.');

  add('beyond', 'nim', 'Nim and Grundy numbers',
    'Solve a sum of independent games with one XOR.',
    `In Nim, the player to move loses exactly when the XOR of all pile sizes is zero. Any impartial game behaves like a pile of size g, its Grundy number: the smallest non-negative integer that no move can reach. Split the position into independent parts, find each Grundy number, and XOR them.`,
    'Compute Grundy numbers for small cases by brute force and look for a period or a formula. Proofs can wait.',
    `us adv/game-theory
     cph 25
     oi math/game-theory/impartial-game/
     cpa game_theory/sprague-grundy-nim`,
    `cs 1730 Nim Game I ~1300
     cs 1098 Nim Game II ~1500
     cs 1099 Stair Game ~1700
     cs 2208 Another Game ~1700
     cs 2207 Grundy's Game ~1900
     cf 768E Game of Stones
     cf 850C Arpa and a game with Mojtaba
     cf 1451F Nullify The Matrix
     ac abc368_f Dividing Game
     ac abc297_g Constrained Nim 2
     ac abc172_f Unfair Nim
     ac abc206_f Interval Game 2
     ac abc255_g Constrained Nim`,
    'The answer to a 2021 選訓營 mock (stone) depends on the XOR of the pile sizes.');

  add('beyond', 'min-cost-flow', 'Minimum cost flow',
    'Send the flow, but as cheaply as possible.',
    `Give each edge a price per unit and repeatedly push flow along the cheapest path that still has room. It solves assignment problems with costs and many "choose k things with the best total" problems. Costs may be negative, so find paths with Bellman-Ford, or use potentials to keep Dijkstra valid.`,
    'Convex costs work too: replace an edge by several unit edges with rising prices, and the flow fills the cheap ones first.',
    `us adv/min-cost-flow
     oi graph/flow/min-cost/
     cpa graph/min_cost_flow`,
    `cs 2129 Task Assignment
     cs 2121 Parcel Delivery
     cs 2130 Distinct Routes II
     cf 863F Almost Permutation
     cf 237E Build String
     cf 1187G Gang Up
     ac practice2_e MinCostFlow ~2200
     ac abc247_g Dream Team
     ac abc214_h Collecting
     kt mincostmaxflow Minimum Cost Maximum Flow`,
    'Full marks on 初選 2021 (密室逃脫) need weighted bipartite matching.');


  /* ------------------------------------------------------------ additional */
  add('additional', 'strings', 'String hashing and KMP',
    'Compare substrings in one step, and find patterns in linear time.',
    `A polynomial hash with prefix values compares any two substrings in O(1). The prefix function (KMP) and the Z-function give exact answers without collisions and expose the periods of a string. Learn one of the two properly.`,
    'Fixed bases and moduli get hacked on Codeforces. Pick a random base and use a modulus near 2^61.',
    `us gold/hashing
     us adv/string-search
     cph 26
     oi string/kmp/
     oi string/hash/
     cpa string/string-hashing
     cpa string/prefix-function`,
    `cf 126B Password
     cf 535D Tavas and Malekas
     cf 1200E Compress Words
     cs 1753 String Matching ~1400
     cs 1732 Finding Borders ~1500
     cs 1733 Finding Periods ~1600
     cs 1111 Longest Palindrome ~1800
     ac abc141_e Who Says a Pun?
     ac abc284_f ABCBAC
     ac abc331_f Palindrome Query
     oz CEOI17_palindromic Palindromic Partitions ~1800
     bj 25008 String Search ~2100
     oz BOI19_necklace4 Necklace (Subtask 4) ~2300
     oz BOI18_genetics Genetics ~2300`,
    'The 2024 初選 editorial mentions hashing only as an optional speed-up.');

  add('additional', 'suffix-structures', 'Suffix arrays and automata',
    'Every substring of a text, organised.',
    `Sorting all suffixes puts equal substrings next to each other, and the LCP array says how much neighbours share. A suffix automaton stores the same information as a compact machine and is often shorter to code for counting problems.`,
    'The number of distinct substrings is n(n+1)/2 minus the sum of the LCP array.',
    `us adv/suffix-array
     us adv/string-suffix
     oi string/sa/
     oi string/sam/
     cpa string/suffix-array
     cpa string/suffix-automaton`,
    `ac practice2_i Number of Substrings ~2200
     cf 427D Match & Catch
     cf 873F Forbidden Indices
     cs 2102 Finding Patterns ~2100
     cs 2105 Distinct Substrings ~2000
     cs 2106 Repeating Substring
     cs 2108 Substring Order I
     ac abc213_f Common Prefixes`,
    '');

  add('additional', 'fft', 'FFT and convolutions',
    'Multiply polynomials in O(n log n).',
    `Whenever you combine two arrays so that index i plus index j lands on index k, that is a convolution. FFT uses complex numbers; NTT does the same exactly under a suitable prime such as 998244353. Reverse one array to turn sums into differences.`,
    'String matching with wildcards or mismatches becomes one convolution per letter.',
    `us adv/fft
     oi math/poly/fft/
     oi math/poly/ntt/
     cpa algebra/fft`,
    `ac practice2_f Convolution ~2200
     kt polymul2 Polynomial Multiplication 2
     cf 993E Nikita and Order Statistics
     cf 954I Yet Another String Matching Problem
     cs 2113 Signal Processing
     cs 2111 Apples and Bananas
     ac abc196_f Substring 2
     ac abc392_g Fine Triplets`,
    '');

  add('additional', 'two-sat', '2-SAT',
    'Settle a list of either/or conditions in linear time.',
    `Skip this while you prepare for TOI, IOI or EGOI: it almost never comes up there. Each variable is true or false and each condition says "a or b". Rewrite it as two implications: not a leads to b, and not b leads to a. The conditions can all hold unless some variable shares a strongly connected component with its own negation, and the component order gives you an actual assignment.`,
    '"At most one of these is true" needs n² clauses if written directly. Prefix variables bring it down to about 3n.',
    `us adv/SCC
     cph 17
     oi graph/2-sat/
     cpa graph/2SAT`,
    `cs 1684 Giant Pizza
     cf 776D The Door Problem
     cf 1215F Radio Stations
     ac practice2_h Two SAT ~2000
     ac abc210_f Coprime Solitaire`,
    'The 2021 初選 editorial mentions it only as another way to finish a matching task.');

  M.TOPICS = T;
  M.TOPIC = Object.fromEntries(T.map(t => [t.id, t]));
})();
