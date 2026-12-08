/* ==========================================================================
   GRAPHICA LAB — COMPLETE TRILINGUAL EDUCATIONAL & UI LOCALIZATION DATA
   (js/locales-edu.js) — Kazakh (kz) & English (en) full content for:
   - All 12 Textbook Chapters (titles, intros, concepts, theory, callouts,
     examples, steps, mistakes, applications, tryYourself, summary, quizzes)
   - All 12 Interactive Lessons + Practice Quizzes
   - All 11 3D Figures (names, descriptions, topology, properties, apps)
   - Static & Dynamic UI Phrase Dictionary (lossless RU <-> KZ <-> EN)
   ========================================================================== */

window.GrafikaEduLocales = (function () {
  'use strict';

  // ---- 12 TEXTBOOK CHAPTERS (KZ & EN) ----
  const TEXTBOOK = {
    en: {
      1: {
        title: 'Fundamentals of Engineering Graphics',
        subtitle: 'The language of engineers: from idea and sketch to exact technical drawing',
        intro: 'Engineering graphics is the international visual language of technology. Engineers, architects, and designers use it to communicate exact shapes, dimensions, and internal structures of any object—from a tiny screw to a bridge or spacecraft. In this chapter you will learn how a technical drawing differs from an artistic drawing, what problems engineering graphics solves, and how to train spatial reasoning.',
        concepts: [
          { term: 'Engineering Graphics', def: 'A discipline combining descriptive geometry (projection theory) and technical drafting (standard drawing rules under GOST/ISO).' },
          { term: 'Technical Drawing', def: 'An engineering document containing strict orthographic views and all dimensional data required to manufacture and inspect a part.' },
          { term: 'Technical Sketch (Pictorial)', def: 'A freehand 3D pictorial illustration drawn in axonometry with accurate proportions to explain a concept quickly.' },
          { term: 'Working Sketch', def: 'A freehand orthographic drawing made without drafting tools, yet preserving projection alignment and exact dimensions.' },
          { term: 'Spatial Reasoning', def: 'The ability to visualize a 3D object across X, Y, and Z axes, rotate it mentally, and convert 2D projections into a solid 3D mental model.' }
        ],
        theory: [
          'An artistic drawing captures visual impression, perspective, and lighting. You cannot machine a metal part from a painting or photograph because perspective distortion alters true proportions and hides internal cavities.',
          'A technical drawing follows strict international standards (ESKD / ISO). Every line weight, dash, arrow, and number carries an exact meaning so any engineer worldwide reads it identically.',
          'Engineering graphics trains two inverse skills: flattening a 3D object into accurate 2D views (creating a drawing) and reconstructing a 3D solid from flat views (reading a drawing). This is the exact foundation of modern 3D CAD.'
        ],
        remember: 'No line on a drawing is accidental. Thick solid lines show visible edges, dashed lines show hidden internal contours, and dash-dot lines mark axes of symmetry.',
        important: 'A great drawing is judged not by artistic shading, but by zero ambiguity: a machinist must be able to produce the part without asking the author a single question.',
        examples: [
          { title: 'Example 1: Pictorial sketch vs. working drawing of a bracket', body: 'During brainstorming, an engineer sketches a 3D bracket in 2 minutes. Once approved, a formal drawing with Front, Top, and Left views and exact dimensions (80×40×50 mm, Ø12 holes) is issued for manufacturing.' },
          { title: 'Example 2: Reading a simple bushing drawing', body: 'Two concentric circles Ø40 and Ø20 on the Top view paired with a 30 mm tall rectangle containing two vertical dashed lines on the Front view immediately tell you it is a hollow cylindrical bushing.' }
        ],
        steps: [
          { action: 'Identify the purpose of the graphic', tool: 'Task analysis', placement: 'Decide between a quick 3D concept sketch or a strict orthographic working drawing', check: 'Verify whether exact millimeters and hidden channels must be shown', why: 'Purpose dictates projection type: axonometry for clarity, orthographic views for accuracy.' },
          { action: 'Decompose the object into basic solids', tool: 'Mental decomposition', placement: 'Separate the base (box), bosses (cylinders/prisms), and cutouts', check: 'Ensure every geometric feature is accounted for', why: 'Every complex machine part is a combination of 5–6 basic geometric solids.' },
          { action: 'Establish the X, Y, Z coordinate system', tool: 'Coordinate axes', placement: 'Align X along length, Y along depth, and Z vertically upward', check: 'All three axes must be mutually perpendicular (90°)', why: 'A unified coordinate frame links all 2D views with the 3D model.' }
        ],
        mistakes: [
          { mistake: 'Mixing artistic perspective into a technical drawing', cause: 'Drawing receding edges converging toward a vanishing point.', fix: 'Always use parallel orthographic projection so parallel edges stay strictly parallel.' },
          { mistake: 'Ignoring internal hidden features', cause: 'Focusing only on the outer silhouette.', fix: 'Check for through-holes and slots and show them with dashed lines or a section view.' }
        ],
        applications: 'Engineering graphics is essential in mechanical engineering, architecture, civil construction, industrial design, aerospace, robotics, and 3D printing.',
        tryYourself: 'Inspect an everyday object on your desk (a mug or flash drive), break it into primitive solids, and open the "Figures" library to compare with 3D models.',
        summary: [
          'Engineering graphics is the standardized universal language of technical design.',
          'Technical drawings eliminate perspective distortion and carry exact manufacturing dimensions.',
          'Spatial reasoning lets you move effortlessly between 2D blueprints and 3D models.'
        ],
        quiz: [
          { q: 'What fundamentally distinguishes a technical drawing from an artistic drawing?', opts: ['Color shading', 'Strict projection rules, ESKD/ISO standards, and exact dimensions', 'Being drawn only on a computer'], ans: 1, exp: 'A technical drawing follows strict standards and provides all exact dimensional data for manufacturing.' },
          { q: 'What is a technical pictorial sketch?', opts: ['A 1:100 floor plan', 'A freehand 3D axonometric illustration with accurate proportions', 'A photograph of a part'], ans: 1, exp: 'A technical pictorial sketch illustrates 3D form quickly by hand in axonometry.' },
          { q: 'Which technique makes complex mechanical parts easier to understand?', opts: ['Decomposing the part into basic geometric solids', 'Ignoring hidden edges', 'Removing coordinate axes'], ans: 0, exp: 'Breaking complex shapes into basic prisms, cylinders, and cutouts is the core method of CAD and drafting.' }
        ]
      },
      2: {
        title: 'Drafting Tools and Drawing Standards',
        subtitle: 'ESKD/ISO standards: line types, line weights, scales, and sheet formats',
        intro: 'Clean technical drawings are instantly readable thanks to drafting standards. In this chapter you will learn drafting tools, standard paper sizes (A4–A0), scale rules, and line types under GOST 2.303 / ISO 128.',
        concepts: [
          { term: 'Sheet Format (A4–A0)', def: 'Standard paper sizes: A4 is 210×297 mm, A3 is 297×420 mm, A2 is 420×594 mm, A1 is 594×841 mm, A0 is 841×1189 mm.' },
          { term: 'Title Block', def: 'The standardized 185×55 mm table in the bottom-right corner listing part name, scale, material, document code, and authors.' },
          { term: 'Drawing Scale', def: 'The ratio of drawn size to actual size: full scale (1:1), reduction (1:2, 1:5), or enlargement (2:1, 5:1).' },
          { term: 'Base Line Weight (S)', def: 'Thickness of the thick continuous visible outline (0.5–1.4 mm), from which all thinner line weights are derived.' }
        ],
        theory: [
          'Manual drafting uses rulers, 45° and 30°/60° set squares, a compass, and graded pencils: hard leads (H, 2H) for thin construction and dimension lines, and softer leads (HB, B) for bold visible outlines.',
          'Line hierarchy gives a drawing visual clarity: thick continuous (S) for visible outlines; thin continuous (S/3) for dimensions, extension lines, and hatching; dashed (S/2) for hidden contours; thin dash-dot for axes of symmetry and circle centers.',
          'Every sheet has a border: 20 mm on the left for binding and 5 mm on the top, right, and bottom. Golden rule of scaling: scale changes only the graphic size on paper—dimension numbers ALWAYS show the true real-world millimeters!'
        ],
        remember: 'Regardless of scale (1:2 or 5:1), the dimension number written on a drawing is ALWAYS the true real-life dimension of the part in millimeters.',
        important: 'Visible contour lines (S) must be clearly 2–3× thicker than dimension and axis lines (S/3). Line contrast is what makes a blueprint legible.',
        examples: [
          { title: 'Example 1: Scaling a 240 mm part onto an A4 sheet', body: 'A 240 mm part will not fit three views on A4 at 1:1. Using scale 1:2, the segment is drawn 120 mm long on paper, while the dimension text still reads "240".' },
          { title: 'Example 2: Combining line types on a flange', body: 'Outer profile uses 0.8 mm thick solid, centerlines use 0.3 mm dash-dot, hidden recess uses 0.35 mm dashed, and dimensions use 0.25 mm thin solid.' }
        ],
        steps: [
          { action: 'Draw the sheet border and title block', tool: 'Ruler & HB pencil', placement: 'Measure 20 mm from the left edge and 5 mm from top, right, and bottom edges', check: 'Verify all four border corners are exactly 90°', why: 'The 20 mm left margin allows binding into a technical album.' },
          { action: 'Draft thin construction layout', tool: 'Hard 2H pencil', placement: 'Lightly sketch axes of symmetry and bounding boxes of all views', check: 'Lines must erase cleanly without denting the paper', why: 'Allows adjusting geometry before final heavy outlining.' },
          { action: 'Ink or darken final contours', tool: 'HB/B pencil or CAD layer', placement: 'Trace circles and arcs first, then horizontal, vertical, and angled straight edges', check: 'Confirm 2–3× thickness contrast between contours and dimensions', why: 'Drawing arcs before straight lines produces seamless tangent joints.' }
        ],
        mistakes: [
          { mistake: 'Drawing all lines with identical thickness', cause: 'Using one pencil with uniform pressure for everything.', fix: 'Separate contour weight (thick S) from helper/dimension lines (thin S/3).' },
          { mistake: 'Writing scaled-down numbers instead of true sizes', cause: 'Dividing actual part dimensions by 2 when using scale 1:2.', fix: 'Always label true millimeters and note the scale solely in the title block.' }
        ],
        applications: 'Drafting standards are mandatory across manufacturing plants, architectural studios, and CAD software (AutoCAD, SolidWorks, KOMPAS-3D).',
        tryYourself: 'Open the "Drawing Album" and inspect the border, title block, and contrast between solid, dashed, and dash-dot lines.',
        summary: [
          'Standard formats (A4–A0), 20/5/5/5 mm borders, and title blocks unify engineering documents.',
          'Line types and thickness contrast (S vs S/3) communicate visible, hidden, and axis geometry.',
          'Scale affects drawing size on paper, never the true dimension numbers.'
        ],
        quiz: [
          { q: 'How wide is the left binding margin on a standard drawing sheet?', opts: ['5 mm', '10 mm', '20 mm'], ans: 2, exp: 'Standard sheets leave 20 mm on the left for binding and 5 mm on the other three sides.' },
          { q: 'If a 100 mm part is drawn at scale 1:2, what number must be written on the dimension line?', opts: ['50', '100', '200'], ans: 1, exp: 'Dimension numbers always show the true real-world size (100 mm).' },
          { q: 'Which line type represents axes of symmetry and circle centers?', opts: ['Dashed line', 'Thin dash-dot line', 'Wavy line'], ans: 1, exp: 'Axes of symmetry and centerlines are drawn with thin dash-dot lines.' }
        ]
      },
      3: {
        title: 'Geometric Constructions',
        subtitle: 'Points, lines, segment & angle bisection, parallels, perpendiculars, and fillets',
        intro: 'Before drafting complex machinery, you must master fundamental geometric constructions. Bisecting segments, drawing exact parallels and perpendiculars, and creating smooth arc fillets ensure mathematical accuracy without eyeballing.',
        concepts: [
          { term: 'Point, Line & Segment', def: 'A point defines exact position, a line is the shortest infinite path, and a segment is bounded by two endpoints.' },
          { term: 'Parallel Lines (a ∥ b)', def: 'Coplanar lines that never intersect and maintain constant distance everywhere.' },
          { term: 'Perpendicular Lines (a ⊥ b)', def: 'Lines intersecting at an exact 90° right angle.' },
          { term: 'Perpendicular Bisector', def: 'A line crossing the exact midpoint of a segment at 90°, constructed with two equal intersecting arcs.' },
          { term: 'Fillet (Tangency Blend)', def: 'A smooth transition between two lines or arcs via a tangent arc of radius R with zero kinks.' }
        ],
        theory: [
          'Measuring with a ruler introduces cumulative 0.5–1 mm errors. Compass-and-straightedge constructions yield exact mathematical results. Two equal arcs of radius R > AB/2 drawn from endpoints A and B intersect at two points defining the exact perpendicular bisector.',
          'To divide any segment into N equal parts (e.g., 5 or 7), apply Thales’ theorem: draw an auxiliary ray at an acute angle, mark N equal steps, connect the last mark to endpoint B, and draw parallel lines through the remaining marks.',
          'In mechanical design, fillets reduce stress concentrations. Every exact fillet requires finding three elements first: the arc center O and the two tangent points T1 and T2.'
        ],
        remember: 'For any fillet: first find the CENTER O, then drop perpendiculars to locate TANGENT POINTS T1 and T2, and only then draw the arc!',
        important: 'Slide a set square along a stationary straightedge to draw parallel lines—never eyeball two ruler measurements.',
        examples: [
          { title: 'Example 1: Bisecting an angle', body: 'Draw an arc from vertex A cutting both sides at B and C. Draw equal arcs from B and C intersecting at D. Ray AD bisects the angle exactly.' },
          { title: 'Example 2: Filleting a 90° corner with R = 20 mm', body: 'Offset both sides inward by 20 mm to find center O. Drop perpendiculars to mark tangent points T1 and T2, then swing the 20 mm arc between them.' }
        ],
        steps: [
          { action: 'Draw base segment AB', tool: 'Ruler & 2H pencil', placement: 'Place segment horizontally in the workspace center', check: 'Mark endpoints A and B cleanly', why: 'Crisp endpoints prevent compass needle slip.' },
          { action: 'Swing intersecting arcs', tool: 'Compass', placement: 'Set radius > AB/2 and draw arcs from A and B intersecting above and below', check: 'Both arcs must use the exact same radius', why: 'Intersection points are equidistant from A and B, guaranteeing 90°.' },
          { action: 'Connect intersections and verify', tool: 'Ruler & set square', placement: 'Connect the top and bottom arc intersections', check: 'Check 90° angle and equal halves', why: 'Gives an exact midpoint and perpendicular without measuring.' }
        ],
        mistakes: [
          { mistake: 'Drawing a fillet arc without locating tangent points', cause: 'Trying to eyeball an arc between two lines.', fix: 'Always locate center O and perpendicular tangent points T1, T2 first.' },
          { mistake: 'Compass radius too small when bisecting', cause: 'Radius < AB/2 causes arcs not to intersect.', fix: 'Set compass radius to roughly 2/3 of segment length.' }
        ],
        applications: 'Geometric constructions and fillets are used in automotive bodywork, gears, brackets, furniture panels, and architectural arches.',
        tryYourself: 'Open "Practice" → "Drafting Training" and interactively adjust fillet radius R step by step.',
        summary: [
          'Compass-and-straightedge constructions achieve mathematical precision.',
          'Thales’ theorem divides any segment into any number of equal parts.',
          'Smooth fillets follow Center O → Tangent points T1, T2 → Arc R.'
        ],
        quiz: [
          { q: 'What radius is required to construct a perpendicular bisector of segment AB?', opts: ['Less than AB/2', 'Equal from A and B, and greater than AB/2', 'Any two different radii'], ans: 1, exp: 'Equal radii greater than AB/2 guarantee symmetrical arc intersections.' },
          { q: 'What must be located before drawing a fillet arc?', opts: ['Only the radius', 'The arc center O and tangent points T1, T2', 'The area'], ans: 1, exp: 'Center O and tangent points T1, T2 define exact seamless transition limits.' },
          { q: 'Which theorem divides a segment into 7 equal parts without a calculator?', opts: ['Pythagorean theorem', 'Thales’ theorem (parallel lines)', 'Law of cosines'], ans: 1, exp: 'Parallel lines through equal steps on an auxiliary ray divide the target segment equally.' }
        ]
      },
      4: {
        title: 'Basic 2D Geometric Figures',
        subtitle: 'Triangles, rectangles, circles, arcs, and regular polygons',
        intro: 'Every face of a 3D solid and every flat profile on a blueprint is built from 2D figures: triangles, squares, rectangles, circles, arcs, and regular polygons.',
        concepts: [
          { term: 'Circle & Arc', def: 'A circle is the locus of points at distance R from a center; an arc is a continuous portion of a circle.' },
          { term: 'Radius (R) & Diameter (Ø)', def: 'Radius R is center-to-edge; diameter Ø = 2R crosses the center. Full circles use Ø, partial arcs use R.' },
          { term: 'Regular Polygon', def: 'A polygon with all equal sides and angles (equilateral triangle, square, regular hexagon for bolt heads).' },
          { term: 'Circumscribed Circle', def: 'A circle passing through all vertices of a polygon; dividing it into N equal arcs constructs an exact N-gon.' }
        ],
        theory: [
          '2D figures split into straight-edged polygons and curved profiles (circles, arcs, ellipses). Every circle must have two perpendicular dash-dot centerlines crossing at dashes in the center and extending 2–5 mm beyond the rim.',
          'Regular hexagons (nuts and bolt heads) have a remarkable property: side length equals the circumscribed circle radius (a = R). Stepping the compass radius 6 times around the circle builds a perfect hexagon!',
          'Standard symbols simplify dimensioning: □ before a number indicates a square (□40), Ø marks full diameters (Ø50), and R marks arc radii (R15).'
        ],
        remember: 'The side of a regular hexagon always equals the radius of its circumscribed circle (a = R).',
        important: 'Circle centerlines must intersect at dashes (not gaps) and extend 2–5 mm past the circle outline.',
        examples: [
          { title: 'Example 1: Constructing a hex nut M16', body: 'Draw perpendicular centerlines and a Ø28 circle (R=14 mm). Step R=14 mm from top and bottom poles to mark 6 vertices and connect them.' },
          { title: 'Example 2: Triangle from three sides (60, 50, 40)', body: 'Draw base 60 mm, swing 50 mm and 40 mm arcs from its endpoints; their intersection uniquely locks the third vertex—explaining why triangles make bridges rigid.' }
        ],
        steps: [
          { action: 'Draw perpendicular centerlines', tool: 'Ruler & 2H pencil', placement: 'Cross horizontal and vertical dash-dot lines at 90°', check: 'Long dashes intersect cleanly at center O', why: 'Establishes an exact anchor for the compass needle.' },
          { action: 'Draw the circumscribed circle', tool: 'Compass', placement: 'Place needle at O and draw circle of radius R', check: 'Check diameter along both axes', why: 'Guarantees all polygon vertices sit equidistant from center.' },
          { action: 'Divide circle and connect vertices', tool: 'Compass & ruler', placement: 'Step radius R around the circle for a hexagon, or connect axis intersections for a square', check: 'Verify all sides are equal', why: 'Prevents skewed angles and unequal edges.' }
        ],
        mistakes: [
          { mistake: 'Omitting circle centerlines', cause: 'Drawing a circle without marking its center axes.', fix: 'Always start every circle with two perpendicular centerlines.' },
          { mistake: 'Confusing Ø and R symbols', cause: 'Using R for full circles or Ø for small corner fillets.', fix: 'Full circles (>180°) use Ø; arcs (≤180°) use R.' }
        ],
        applications: '2D profiles define sheet-metal laser cutting, structural beams, flanges, hex fasteners, and rigid bridge trusses.',
        tryYourself: 'Draft a regular hexagon of radius 30 mm using only a compass and ruler, then confirm every side measures 30 mm.',
        summary: [
          '2D shapes consist of polygons and curved contours (circles, arcs).',
          'Full circles use Ø, arcs use R, and squares use □.',
          'A regular hexagon has side length equal to its circumscribed radius (a = R).'
        ],
        quiz: [
          { q: 'What is the side length of a regular hexagon inscribed in a circle of radius R?', opts: ['R / 2', 'Equal to radius R', '2 × R'], ans: 1, exp: 'Six 60° equilateral triangles form a regular hexagon, so a = R.' },
          { q: 'Which symbol denotes the size of a FULL circle?', opts: ['R', 'Ø (diameter)', '□'], ans: 1, exp: 'Full circles are always dimensioned by diameter Ø.' },
          { q: 'Why are triangles the basis of bridge trusses?', opts: ['Easier to paint', 'A triangle is geometrically rigid once its three side lengths are fixed', 'It has the most corners'], ans: 1, exp: 'A triangle cannot deform without changing a side length.' }
        ]
      },
      5: {
        title: '3D Geometric Solids',
        subtitle: 'Polyhedra (cube, prism, pyramid, tetrahedron) and solids of revolution (cylinder, cone, sphere)',
        intro: 'Moving from 2D to 3D is a major milestone in engineering graphics. In this chapter you will master eight fundamental 3D solids, their topology (faces, vertices, edges), and the difference between polyhedra and solids of revolution.',
        concepts: [
          { term: 'Face', def: 'A flat polygonal surface bounding a polyhedron (a cube has 6 square faces).' },
          { term: 'Edge', def: 'A straight line segment where two adjacent faces meet (a cube has 12 edges).' },
          { term: 'Vertex', def: 'A corner point where three or more edges meet (a cube has 8 vertices).' },
          { term: 'Polyhedron', def: 'A 3D solid bounded purely by flat faces: cube, box, prism, pyramid, tetrahedron.' },
          { term: 'Solid of Revolution', def: 'A solid generated by rotating a 2D profile around an axis: cylinder, cone, sphere.' }
        ],
        theory: [
          'Every convex polyhedron obeys Euler’s formula: V − E + F = 2 (Vertices minus Edges plus Faces equals 2). Cube: 8 − 12 + 6 = 2. Tetrahedron: 4 − 6 + 4 = 2. 3D CAD engines use this formula to verify watertight meshes.',
          'A prism has two parallel congruent bases and rectangular side faces. A pyramid has one base and triangular side faces meeting at a single apex.',
          'Solids of revolution have curved surfaces and an axis of rotation (dash-dot line). A cylinder projects as a circle from above and a rectangle from the front; a cone projects as a circle and triangle; a sphere projects as equal circles in all three views.'
        ],
        remember: 'Euler’s formula for convex polyhedra: V − E + F = 2. Cube: 8−12+6=2. Square pyramid: 5−8+5=2.',
        important: 'On a cylinder, cone, or sphere, the outer boundary lines on the Front view are silhouette generators—not sharp edges.',
        examples: [
          { title: 'Example 1: Triangular prism vs. square pyramid', body: 'A triangular prism has 5 faces, 9 edges, 6 vertices. A square pyramid has 5 faces, 8 edges, 5 vertices, and shows two diagonals meeting at the apex on the Top view.' },
          { title: 'Example 2: Cylinder, cone, and sphere views', body: 'All three look like a circle from above, but from the front they immediately separate into rectangle, triangle, and circle.' }
        ],
        steps: [
          { action: 'Classify the solid', tool: 'Topological analysis', placement: 'Determine whether it is a polyhedron (flat faces) or a solid of revolution (curved surface)', check: 'A circular view typically indicates a solid of revolution', why: 'Determines whether a rotational axis is needed.' },
          { action: 'Count faces, vertices, and edges', tool: '3D Figures Inspector', placement: 'Orbit the solid 360° in the Figures library', check: 'Verify Euler’s formula V − E + F = 2', why: 'Ensures no hidden rear faces or edges are missed.' },
          { action: 'Define bounding dimensions', tool: 'Dimension controls', placement: 'Boxes need W×D×H; cylinders/cones need Ø and H; spheres need only Ø', check: 'Confirm minimum complete dimension set', why: 'Uniquely defines the 3D geometry without redundancy.' }
        ],
        mistakes: [
          { mistake: 'Confusing prism and pyramid', cause: 'Both can feature triangular faces.', fix: 'Prisms have two parallel bases; pyramids taper to a single apex.' },
          { mistake: 'Forgetting diagonals on a pyramid’s Top view', cause: 'Drawing only the square base.', fix: 'Always draw the four slanted edges converging to the apex on the Top view.' }
        ],
        applications: 'Shafts and pipes are cylinders; funnels and nozzles are cones; bearings are spheres; beams and housings are boxes; roof trusses and gussets are prisms.',
        tryYourself: 'Open the "Figures" library, inspect Cube, Pyramid, Cylinder, and Sphere in 3D, and compare their faces, vertices, and edges.',
        summary: [
          '3D solids divide into polyhedra and solids of revolution.',
          'Polyhedra follow Euler’s formula: V − E + F = 2.',
          'Mastering 8 primitive solids enables analyzing and modeling any complex part.'
        ],
        quiz: [
          { q: 'How many faces, edges, and vertices does a cube have?', opts: ['4 faces, 6 edges, 4 vertices', '6 faces, 12 edges, 8 vertices', '8 faces, 12 edges, 6 vertices'], ans: 1, exp: 'A cube has 6 square faces, 12 edges, and 8 vertices.' },
          { q: 'Rotating which 2D shape around a leg forms a right circular cone?', opts: ['Rectangle', 'Right triangle', 'Semicircle'], ans: 1, exp: 'Rotating a right triangle around one leg sweeps out a cone.' },
          { q: 'Which solid looks like a circle from above and a rectangle from the front?', opts: ['Cone', 'Sphere', 'Cylinder'], ans: 2, exp: 'A vertical cylinder projects as a circle on Top view and a rectangle on Front view.' }
        ]
      },
      6: {
        title: 'Projections and Object Views',
        subtitle: 'How Front (V), Top (H), and Left (W) views fully describe a 3D object',
        intro: 'A single 2D view rarely defines a 3D shape uniquely: a circle from above could be a cylinder, cone, or sphere. Engineering graphics solves this with a linked system of orthographic views.',
        concepts: [
          { term: 'Projection', def: 'A 2D image formed by projecting parallel rays from every point of a 3D object onto a plane.' },
          { term: 'Front View (V)', def: 'The principal view showing Length (X) and Height (Z), chosen to reveal the most shape detail.' },
          { term: 'Top View (H)', def: 'View looking straight down, showing Length (X) and Depth (Y).' },
          { term: 'Left View (W)', def: 'View looking from the left side, showing Depth (Y) and Height (Z).' },
          { term: 'Projection Alignment', def: 'Strict alignment: Top view sits directly below Front view (shared X), Left view sits directly right of Front view (shared Z).' }
        ],
        theory: [
          'Imagine placing a part inside a glass box and casting parallel shadows onto its Front (V), Bottom (H), and Right (W) walls. Unfolding the box gives the three standard orthographic views.',
          'Each view captures two of the three 3D coordinates: V shows X & Z, H shows X & Y, W shows Y & Z. Together they fix every vertex in 3D space.',
          'Reading a blueprint means matching features across views along projection lines so every boss, step, and cutout aligns cleanly.'
        ],
        remember: 'V and H share Length (X). V and W share Height (Z). H and W share Depth (Y).',
        important: 'Use the minimum number of views needed for complete clarity—1–2 for simple plates, 3 for stepped parts with slots.',
        examples: [
          { title: 'Example 1: Why one view is not enough', body: 'A 60×40 rectangle on Front view V could be a flat plate, box, or Ø60 cylinder. Adding Top view H (a Ø60 circle) proves it is a cylinder.' },
          { title: 'Example 2: Tracing a through-slot across views', body: 'A bottom cutout on Front view V lines up with dashed lines across the entire depth on Top view H, proving the slot runs all the way through.' }
        ],
        steps: [
          { action: 'Select the Front View (V)', tool: '3D form analysis', placement: 'Orient the part to maximize visible contours and minimize dashed lines', check: 'Main silhouette is immediately clear', why: 'A strong Front view simplifies the entire blueprint.' },
          { action: 'Project the Top View (H)', tool: 'Vertical alignment lines', placement: 'Drop vertical rays from every edge on V straight down', check: 'Width of H matches V to the millimeter', why: 'Maintains shared X coordinates.' },
          { action: 'Align Height on Left View (W)', tool: 'Horizontal alignment lines', placement: 'Extend horizontal rays from V rightward onto W', check: 'Top and bottom heights match V exactly', why: 'Prevents vertical misalignment of steps and holes.' }
        ],
        mistakes: [
          { mistake: 'Placing the Left view on the left of the Front view', cause: 'Taking "left view" literally in first-angle (GOST/ISO) projection.', fix: 'In first-angle projection (GOST 2.305), you look from the left and project onto the plane placed to the RIGHT of the Front view.' },
          { mistake: 'Breaking projection alignment', cause: 'Drawing views in arbitrary positions on the sheet.', fix: 'Always align H directly below V and W directly level to the right of V.' }
        ],
        applications: 'The three-view system powers mechanical blueprints and architectural drawings (elevation = Front view, floor plan = Top view).',
        tryYourself: 'Open "Projection Lab" (in Practice) and rotate a 3D part while watching V, H, and W update in real time.',
        summary: [
          'Three aligned views (V, H, W) uniquely define any 3D object on paper.',
          'Strict X, Y, Z projection alignment connects all views.',
          'Reading a drawing requires comparing features across linked views together.'
        ],
        quiz: [
          { q: 'Which two dimensions appear on the Top View (H)?', opts: ['Length (X) and Height (Z)', 'Length (X) and Depth (Y)', 'Depth (Y) and Height (Z)'], ans: 1, exp: 'Looking from above reveals Length (X) and Depth (Y).' },
          { q: 'Which coordinate is shared by Front View (V) and Left View (W)?', opts: ['Height (Z)', 'Length (X)', 'Radius only'], ans: 0, exp: 'V and W sit on the same horizontal level and share Height (Z).' },
          { q: 'Where is the Top View (H) placed under GOST 2.305?', opts: ['Above Front view', 'Directly below Front view', 'To the right of Front view'], ans: 1, exp: 'Top view H always sits directly beneath Front view V.' }
        ]
      },
      7: {
        title: 'Orthographic Projection (Monge Method)',
        subtitle: 'Three projection planes, the 45° miter line, and constructing the third view from two',
        intro: 'Orthographic projection, formalized by Gaspard Monge, is the backbone of technical drafting. Here you will master the Monge epure and learn to construct the Left view (W) cleanly from Front (V) and Top (H) views using a 45° miter line.',
        concepts: [
          { term: 'Orthographic Projection', def: 'Parallel projection where all rays strike the projection plane at an exact 90° angle.' },
          { term: 'Monge Epure (Multiview Drawing)', def: 'Unfolding planes H and W onto the plane of V so all three views lie flat on one sheet.' },
          { term: '45° Miter Line', def: 'A 45° diagonal line in the lower-right quadrant that transfers Depth (Y) from Top view H to Left view W.' },
          { term: 'Hidden Contour', def: 'Internal edges obscured by solid material, drawn with dashed lines.' }
        ],
        theory: [
          'Because projection rays are perpendicular to the plane, any face parallel to V, H, or W appears in true size and true angle with zero distortion.',
          'Unfolding H downward and W rightward splits the Y axis into downward (on H) and rightward (on W). A horizontal ray from H hits the 45° miter line and bounces straight up onto W—transferring exact depth without measuring.',
          'To find any point on W: intersect the horizontal height ray from V (Z) with the bounced depth ray from H (Y).'
        ],
        remember: 'Point on Left View W = Horizontal ray from V (Height Z) + Bounced ray from H via 45° miter line (Depth Y)!',
        important: 'Draw alignment rays and the 45° miter line thin (S/3) so they never clutter the bold object outline.',
        examples: [
          { title: 'Example 1: Left view of a stepped support', body: 'Transfer step heights from V and central slot depth from H via the 45° line to get the exact W profile and dashed slot line.' },
          { title: 'Example 2: Slanted bevel face', body: 'A 45° bevel edge on V projects as a foreshortened rectangle on H and W, whose exact boundaries align with the bevel endpoints.' }
        ],
        steps: [
          { action: 'Draw axes and 45° miter line', tool: '45° set square & 2H pencil', placement: 'Draw horizontal X, vertical Z, and a 45° diagonal in the bottom-right quadrant', check: 'Diagonal bisects the 90° quadrant cleanly', why: 'Transfers Y depth accurately without ruler errors.' },
          { action: 'Transfer bounding box to W', tool: 'Projection rays', placement: 'Project top/bottom from V rightward and front/back from H via 45° upward', check: 'W bounding box matches Z height and Y depth', why: 'Frames all internal details of the Left view.' },
          { action: 'Trace visible & hidden lines', tool: 'HB & 2H pencils', placement: 'Mark steps facing left as solid, and obscured slots behind walls as dashed', check: 'Cross-check every line against V and H', why: 'Prevents missing hidden channels.' }
        ],
        mistakes: [
          { mistake: 'Omitting dashed lines for hidden slots', cause: 'Tracing only the outer boundary.', fix: 'Verify every cutout on V and H to see where it sits on W.' },
          { mistake: 'Swapping front and back walls on W', cause: 'Misunderstanding plane rotation.', fix: 'Remember: the front of the part (bottom of H) appears on the RIGHT side of W!' }
        ],
        applications: 'Monge multiview drawings are automatically generated by every CAD drafting suite (SolidWorks, AutoCAD, KOMPAS-3D).',
        tryYourself: 'Open "Projection Lab", enable helper lines, and click SCAN OBJECT to watch the live 45° Monge epure trace.',
        summary: [
          'Perpendicular rays preserve true dimensions on parallel faces.',
          'The 45° miter line transfers depth Y from H to W effortlessly.',
          'Every point on the third view lies at the intersection of rays from the first two views.'
        ],
        quiz: [
          { q: 'At what angle is the miter line drawn in a Monge epure?', opts: ['30°', '45°', '60°'], ans: 1, exp: 'The 45° miter line transfers depth Y from H to W.' },
          { q: 'At what angle do rays strike the plane in orthographic projection?', opts: ['45°', '90° (perpendicular)', 'From a single point'], ans: 1, exp: 'Orthographic projection uses parallel rays at 90° to the plane.' },
          { q: 'How is an internal slot behind a solid wall drawn on the Left view?', opts: ['Thick solid line', 'Dashed line', 'Omitted'], ans: 1, exp: 'Hidden internal edges are always drawn with dashed lines.' }
        ]
      },
      8: {
        title: 'Axonometry and Isometric Drawing',
        subtitle: '3D on paper: 120° axes, isometric cube, isometric oval, and cylinder',
        intro: 'Isometric projection displays all three dimensions on one intuitive 3D view without perspective distortion—ideal for visualizing parts and assembly guides.',
        concepts: [
          { term: 'Axonometry', def: 'Pictorial projection showing a 3D object together with its X, Y, Z axes on a single plane.' },
          { term: 'Isometric Projection', def: 'Axonometry where all three axes meet at equal 120° angles and share equal scale along X, Y, and Z.' },
          { term: 'Isometric Oval (Ellipse)', def: 'How a circle appears on an isometric face; inscribed inside an isometric rhombus.' },
          { term: 'Isometry vs. Perspective', def: 'In perspective, parallel lines converge; in isometry, parallel edges ALWAYS stay parallel.' }
        ],
        theory: [
          'In isometric drawing, Z points straight up while X and Y tilt downward at 30° from horizontal (making 120° between every pair of axes).',
          'Measure distances ONLY parallel to the X, Y, and Z axes. For angled edges, plot their endpoints by coordinates and connect them.',
          'A circle on a cube face projects as an ellipse (oval) tangent to the midpoints of a rhombus of side Ø. Its major axis is 1.22·Ø and minor axis is 0.71·Ø.'
        ],
        remember: 'Isometric axes: Z straight up, X and Y at 30° to horizontal (120° apart). Parallel lines never converge!',
        important: 'Every circle on an isometric face is drawn as an OVAL (ellipse), never a round circle.',
        examples: [
          { title: 'Example 1: Isometric 40×40×40 cube', body: 'Step 40 mm along X, Y, and Z from origin O and close all three visible faces with parallel lines.' },
          { title: 'Example 2: Vertical cylinder Ø40, H=50', body: 'Draw bottom and top 40×40 rhombuses 50 mm apart along Z, inscribe ovals, and join their outer tangents with vertical lines.' }
        ],
        steps: [
          { action: 'Construct isometric axes', tool: '30°/60° set square', placement: 'Draw vertical Z and X, Y downward at 30°', check: 'All three angles between axes equal 120°', why: 'Sets reference directions for every edge.' },
          { action: 'Build the bounding box', tool: '2H pencil', placement: 'Lay out W along X, D along Y, H along Z', check: 'Opposite edges are strictly parallel', why: 'Provides a clean wireframe cage for steps and cutouts.' },
          { action: 'Inscribe ovals for cylinders/holes', tool: 'Compass (4-center method)', placement: 'Draw a rhombus of side Ø and fit 4 tangent arcs', check: 'Oval touches all four rhombus midpoints', why: 'Produces a realistic 3D circular hole or boss.' }
        ],
        mistakes: [
          { mistake: 'Drawing a compass circle instead of an oval', cause: 'Trying to shortcut hole drawing.', fix: 'Always construct the isometric rhombus and ellipse.' },
          { mistake: 'Non-parallel isometric edges', cause: 'Freehand drawing without a 30° set square.', fix: 'Keep every X, Y, Z edge strictly parallel to its axis.' }
        ],
        applications: 'Used in assembly manuals, piping schematics, architectural cutaways, technical illustration, and isometric 3D games.',
        tryYourself: 'Open "3D Builder" and assemble a stepped block on the isometric grid while observing live orthographic views.',
        summary: [
          'Isometry presents a clear 3D view with parallel edges preserved.',
          'Axes sit 120° apart (X and Y at 30° from horizontal).',
          'Circles appear as ellipses inscribed in isometric rhombuses.'
        ],
        quiz: [
          { q: 'At what angle to the horizontal are X and Y tilted in isometry?', opts: ['15°', '30°', '45°'], ans: 1, exp: 'X and Y tilt 30° downward from horizontal, creating 120° between all axes.' },
          { q: 'How does isometry differ from perspective?', opts: ['Parallel edges always remain parallel in isometry', 'Isometry cannot show height', 'All lines meet at one point'], ans: 0, exp: 'Isometry is a parallel projection with no vanishing points.' },
          { q: 'How does a circle on the top face of a cube appear in isometry?', opts: ['As a square', 'As an oval (ellipse) in a rhombus', 'As a perfect circle'], ans: 1, exp: 'Tilted circles project as ellipses (ovals).' }
        ]
      },
      9: {
        title: 'Dimensions and Dimensioning Rules',
        subtitle: 'GOST 2.307 / ISO rules: extension lines, arrows, numbers, Ø, R, and angles',
        intro: 'A blueprint cannot be manufactured without accurate dimensions. Standard dimensioning rules keep drawings clean, unambiguous, and error-free on the shop floor.',
        concepts: [
          { term: 'Extension Line', def: 'Thin continuous line extending from a feature perpendicular to the dimension line, protruding 1–5 mm past the arrowhead.' },
          { term: 'Dimension Line', def: 'Thin continuous line with arrowheads placed parallel to the measured edge, 7–10 mm from the outline.' },
          { term: 'Dimension Number', def: 'True size in millimeters (without writing "mm"), centered above horizontal lines or to the left of vertical lines.' },
          { term: 'Overall Dimensions', def: 'Maximum external length, width, and height—always placed farthest from the part outline.' }
        ],
        theory: [
          'All linear dimensions on mechanical drawings are in millimeters without unit text. Angles include the ° symbol (e.g., 45°). Every dimension is stated ONCE only—never duplicated across views.',
          'Place smaller detail dimensions closer to the outline (10 mm) and larger overall dimensions farther out (+7–10 mm) so dimension and extension lines never cross.',
          'Use standard shape prefixes: Ø for diameters, R for radii (one arrow pointing to the arc), □ for squares, s for plate thickness, and 2×45° for chamfers.'
        ],
        remember: 'Place every dimension ONCE only! Smaller dimensions closer to the part (10 mm), overall dimensions farther outside.',
        important: 'Write numbers ABOVE horizontal lines and to the LEFT of vertical lines. Never write "mm" next to linear numbers.',
        examples: [
          { title: 'Example 1: Dimensioning a plate with a hole and fillet', body: 'Show overall 80 and 50, hole center offsets 25 and 25, hole diameter Ø16, and corner radius R10 with zero crossing lines.' },
          { title: 'Example 2: Chamfer notation 2×45°', body: 'One compact callout "2×45°" replaces two separate dimensions and is instantly understood by machinists.' }
        ],
        steps: [
          { action: 'Draw extension lines', tool: '2H pencil', placement: 'Extend thin lines 12–14 mm outward from measured corners', check: 'Extend 1–5 mm past arrowheads', why: 'Separates dimensioning from the bold part contour.' },
          { action: 'Draw dimension lines & arrows', tool: 'Ruler & HB pencil', placement: 'Place detail dimensions at 10 mm and overall dimensions 8 mm farther out', check: 'Sharp arrowheads touch extension lines cleanly', why: 'Prevents cluttered crossing lines.' },
          { action: 'Add numbers and symbols (Ø, R, □)', tool: 'Drafting lettering', placement: 'Center numbers 1 mm above the line', check: 'No duplicates and no "mm" text', why: 'Ensures full compliance with drafting standards.' }
        ],
        mistakes: [
          { mistake: 'Duplicating the same dimension on two views', cause: 'Trying to be extra helpful by repeating width.', fix: 'State each dimension once on the clearest view.' },
          { mistake: 'Crossing dimension and extension lines', cause: 'Placing overall dimensions inside smaller ones.', fix: 'Step dimensions outward from smallest to largest.' }
        ],
        applications: 'Accurate dimensioning drives CNC machining, laser cutting, architectural construction, 3D printing, and quality inspection.',
        tryYourself: 'Open the "Drawing Album", toggle Dimensions ON, and study how overall and detail dimensions are spaced.',
        summary: [
          'Linear dimensions are in millimeters without "mm"; angles use °.',
          'Each dimension appears strictly once, ordered from smallest inside to overall outside.',
          'Symbols Ø, R, □, and s concisely communicate geometric form.'
        ],
        quiz: [
          { q: 'How many times should a single dimension be shown on a drawing?', opts: ['On every view', 'Strictly once', 'At least twice'], ans: 1, exp: 'Duplicating dimensions is forbidden to prevent contradictions.' },
          { q: 'How far from the part outline is the first dimension line placed?', opts: ['1–2 mm', '7–10 mm', '30–40 mm'], ans: 1, exp: 'First dimension lines sit 7–10 mm away from the outline.' },
          { q: 'How many arrowheads does a radius (R) dimension line have?', opts: ['Two', 'One arrow pointing to the arc', 'None'], ans: 1, exp: 'A radius line runs from center to arc with a single arrowhead.' }
        ]
      },
      10: {
        title: 'Sections and Cuts',
        subtitle: 'Looking inside a part: cutting plane, 45° hatching, and Section vs. Cut',
        intro: 'When internal holes and cavities create a tangle of overlapping dashed lines, engineers slice the part mentally with a cutting plane to reveal its interior cleanly.',
        concepts: [
          { term: 'Cross-Section (Сечение)', def: 'Shows ONLY the flat shape lying directly inside the cutting plane—nothing behind it.' },
          { term: 'Section View / Cut (Разрез)', def: 'Shows BOTH the cut material in the plane (hatched) AND visible edges behind the cutting plane.' },
          { term: 'Hatching (45°)', def: 'Thin parallel lines at 45° spaced 2–4 mm apart indicating solid cut metal.' },
          { term: 'Cutting Plane Line (A–A)', def: 'Thick broken end strokes with view-direction arrows and capital letters showing where the cut occurs.' }
        ],
        theory: [
          'Key formula: Cut (Разрез) = Cross-Section (Сечение) + visible geometry behind the plane. Use cross-sections for shafts, ribs, and keyways; use full cuts for hollow bushings, valves, and housings.',
          'Empty cavities and holes remain WHITE (unhatched); only solid cut walls receive 45° hatching. Adjacent parts in an assembly are hatched in opposite directions (+45° and −45°).',
          'For symmetric parts, you may combine half exterior view (left of axis) with half section view (right of axis), separated by the dash-dot axis of symmetry.'
        ],
        remember: 'Cut (Разрез) shows the cut plane PLUS what lies behind it. Cross-Section (Сечение) shows ONLY the cut plane. Metal is hatched at 45°!',
        important: 'A mental cut applies ONLY to that single view—other views (like the Top view) remain completely uncut!',
        examples: [
          { title: 'Example 1: Front section of a flanged bushing', body: 'Cutting along the axis turns hidden bore lines into thick solid lines with 45° hatched walls, allowing clear internal diameter dimensioning.' },
          { title: 'Example 2: Removed cross-section of a shaft keyway', body: 'A single removed circle with a keyway notch cleanly shows slot depth without drawing a full side view.' }
        ],
        steps: [
          { action: 'Choose cutting plane position', tool: 'Internal cavity analysis', placement: 'Pass the plane through the axis of symmetry or main hole centers', check: 'Reveals maximum internal detail', why: 'One well-placed cut clarifies the entire interior.' },
          { action: 'Draw exposed solid contours', tool: 'HB pencil', placement: 'Convert revealed internal holes from dashed to thick solid lines', check: 'No hatch lines cross empty holes', why: 'Holes are air and must remain unhatched.' },
          { action: 'Apply 45° hatching', tool: '45° set square & 2H pencil', placement: 'Draw uniform thin parallel lines across solid cut walls only', check: 'Consistent angle and spacing across the part', why: 'Visually separates solid walls from hollow cavities.' }
        ],
        mistakes: [
          { mistake: 'Hatching across an empty hole', cause: 'Hatching the entire bounding rectangle mechanically.', fix: 'Hatch only solid walls; leave bores and channels white.' },
          { mistake: 'Keeping redundant dashed lines inside a section', cause: 'Not cleaning up already-revealed contours.', fix: 'Exposed features become solid; omit redundant dashed clutter.' }
        ],
        applications: 'Sections and cuts are indispensable in engine blueprints, hydraulic valves, gearboxes, architectural building sections, and CAD section planes.',
        tryYourself: 'Open the "Drawing Album" and find the sectioned sheets with 45° hatching to observe how internal channels open up.',
        summary: [
          'A cut includes geometry behind the plane; a cross-section shows only the cut plane.',
          'Cut metal is hatched with thin 45° lines; empty holes stay white.',
          'Half-view / half-section saves space on symmetric parts.'
        ],
        quiz: [
          { q: 'How does a section view (cut) differ from a cross-section?', opts: ['No difference', 'A cut shows both the cut plane and what lies behind it; a cross-section shows only the cut plane', 'Cross-sections are never hatched'], ans: 1, exp: 'A cut includes visible edges behind the plane, whereas a cross-section shows only the plane intersection.' },
          { q: 'At what angle is standard metal hatching drawn?', opts: ['30°', '45°', '90°'], ans: 1, exp: 'Metal hatching uses thin parallel lines at 45°.' },
          { q: 'What remains unhatched in a hollow bushing section?', opts: ['Solid metal walls', 'The empty inner bore', 'The entire sheet'], ans: 1, exp: 'Only solid cut material is hatched; empty cavities remain white.' }
        ]
      },
      11: {
        title: 'Complex and Composite Solids',
        subtitle: 'Boolean union & subtraction, stepped supports, slots, ribs, and holes',
        intro: 'Real mechanical parts combine multiple primitives: stepped bases, cylindrical bosses, cutouts, and holes. Here you will master composite analysis and step-by-step 3D assembly.',
        concepts: [
          { term: 'Form Decomposition', def: 'Breaking a complex part into simple positive solids and negative cutouts.' },
          { term: 'Boolean Union (+)', def: 'Adding one 3D solid onto another (e.g., placing a cylinder on a rectangular flange).' },
          { term: 'Boolean Subtraction (−)', def: 'Removing volume to create slots, holes, chamfers, or pockets.' },
          { term: 'Intersection / Seam Line', def: 'The visible edge where two distinct geometric surfaces meet.' }
        ],
        theory: [
          'Both traditional drafting and modern 3D CAD (CSG) use the same equation: Complex Part = Base Solid + Bosses (+) − Slots & Holes (−).',
          'Alignment and coaxial positioning are crucial: every added feature must anchor to a base face or symmetry axis to avoid gaps or skew.',
          'When two merged faces lie in the exact same plane (coplanar), the dividing seam disappears—they form one continuous surface.'
        ],
        remember: 'Complex Part = Base + Bosses (+) − Holes & Slots (−). Always start with the largest base element!',
        important: 'Coplanar faces of a single unified part have NO dividing line between them.',
        examples: [
          { title: 'Example 1: Flanged bushing composition', body: '60×60×20 square base + coaxial Ø36 cylinder − through-hole Ø18 = a complete industrial bushing in three steps.' },
          { title: 'Example 2: Bracket with stiffening rib', body: 'Adding a 10 mm triangular prism rib to an L-bracket dramatically increases strength with minimal weight.' }
        ],
        steps: [
          { action: 'Create the base plate', tool: 'Guided Build / 3D Builder', placement: 'Place base block at Z = 0 with exact W×D×H', check: 'Base sits flush on the grid', why: 'Serves as the geometric datum for all subsequent parts.' },
          { action: 'Add bosses or cylinders', tool: 'Primitive tools', placement: 'Snap upper solid onto Z = H_base aligned to center', check: 'Orbit 360° to confirm zero gaps', why: 'Ensures a monolithic composite structure.' },
          { action: 'Verify live orthographic views', tool: 'V, H, W projections', placement: 'Check alignment and dashed hidden slots', check: 'Axes and overall sizes match all three views', why: 'Catches depth errors early.' }
        ],
        mistakes: [
          { mistake: 'Drawing a seam line between coplanar faces', cause: 'Drafting joined blocks without merging them.', fix: 'Erase interior seams where two faces share one plane.' },
          { mistake: 'Losing coaxial alignment on cylinders', cause: 'Placing cylinders by eye.', fix: 'Align cylinder axes with the base centerlines.' }
        ],
        applications: 'Boolean composition (+ / −) is the core workflow in SolidWorks, Fusion 360, KOMPAS-3D, Blender, and 3D printing.',
        tryYourself: 'Open "Guided Build" (in Practice) and complete the "Stepped Object" and "Cylindrical Bushing" builds.',
        summary: [
          'Complex parts are built by combining union (+) and subtraction (−) of primitives.',
          'Always construct from the largest base solid outward.',
          'Coplanar faces merge seamlessly without a dividing line.'
        ],
        quiz: [
          { q: 'Which element should you create first when modeling a composite part?', opts: ['Small chamfers', 'The main base solid (support plate)', 'Random holes'], ans: 1, exp: 'The base solid defines datum faces and coordinates for all other features.' },
          { q: 'Which operation creates a through-slot or hole in a 3D model?', opts: ['Union (+)', 'Subtraction (−)', 'Scaling'], ans: 1, exp: 'Holes and slots are formed by subtracting volume.' },
          { q: 'What happens to the seam when two faces of a single part lie in the same plane?', opts: ['Drawn double thick', 'It disappears (faces merge into one plane)', 'Drawn wavy'], ans: 1, exp: 'Coplanar faces of a unified solid have no dividing edge.' }
        ]
      },
      12: {
        title: 'From Blueprint to 3D Model',
        subtitle: 'Complete engineering cycle: reading drawings, mental 3D synthesis, assembly, and verification',
        intro: 'This capstone chapter brings the entire textbook together: taking a 2D multiview blueprint, picturing the exact 3D object, choosing primitives, assembling the 3D model, and verifying it back against all three orthographic views.',
        concepts: [
          { term: 'Blueprint Reading', def: 'Mentally reconstructing exact 3D shape, dimensions, and interior features from 2D orthographic views.' },
          { term: 'Spatial Synthesis', def: 'Combining aligned information across V, H, and W to identify every boss and cutout.' },
          { term: '3D Model Verification', def: 'Reverse-checking a built 3D model by comparing its V, H, and W projections against the original blueprint.' },
          { term: 'Capstone Project', def: 'Full independent workflow: read → select primitives → assemble → verify.' }
        ],
        theory: [
          'Follow the 5-step reading algorithm: (1) read title block, (2) check overall X×Y×Z dimensions, (3) identify the base solid, (4) read each step, bevel, slot, and hole across at least TWO views, (5) synthesize the complete 3D solid.',
          'Never judge a feature from one view alone: a rectangle on V could be a cylinder (circle on H), bevel (triangle on W), or box (rectangle on H).',
          'To guarantee 100% accuracy, inspect your assembled 3D model strictly from Front (V), Top (H), and Left (W) and confirm every visible and dashed line matches the blueprint.'
        ],
        remember: 'Golden rule of blueprint reading: determine every feature’s 3D shape from at least TWO linked views, then verify your finished 3D model across V, H, and W!',
        important: 'Verify not only the outer silhouette, but also overall X, Y, Z dimensions and hidden slot positions.',
        examples: [
          { title: 'Example 1: Rebuilding a portal frame from blueprint', body: 'Front view shows a U-arch with a triangular top; Top view shows a rectangular footprint with dashed opening lines—built in 3D Builder in 6 clicks.' },
          { title: 'Example 2: Final verification in Challenges', body: 'Rotate a 3D part in Challenges and pick the exact matching orthographic blueprint out of four options.' }
        ],
        steps: [
          { action: 'Extract overall sizes & base shape', tool: 'V, H, W analysis', placement: 'Note X, Y, Z bounds and primary support body', check: 'Dimensions agree across all views', why: 'Sets accurate scale for the 3D model.' },
          { action: 'Assemble primitives on the grid', tool: '3D Builder', placement: 'Place base, then snap columns, steps, or cylinders', check: 'Save assembly and check Live Projections', why: 'Turns the 2D blueprint into a real 3D solid.' },
          { action: 'Reverse-verify all three views', tool: 'Orthographic check', placement: 'Compare Front, Top, and Left views with the task', check: '100% match of visible and hidden lines', why: 'Guarantees an error-free final project.' }
        ],
        mistakes: [
          { mistake: 'Guessing 3D shape from one view only', cause: 'Skipping Top and Left views.', fix: 'Always trace alignment rays to at least two views.' },
          { mistake: 'Skipping orthographic verification', cause: 'Checking only the isometric angle.', fix: 'Inspect strict Front, Top, and Left views before submitting.' }
        ],
        applications: 'The Blueprint → 3D Model → Verification loop is daily practice for mechanical engineers, architects, CNC programmers, and industrial designers.',
        tryYourself: 'Complete all 4 spatial Challenges (in Practice) and build & save your own capstone assembly in 3D Builder!',
        summary: [
          'Read drawings systematically: title block → overall bounds → base solid → multi-view features → 3D synthesis.',
          'Always verify every feature across at least two linked views.',
          'Reverse projection checking against V, H, and W guarantees a flawless 3D model.'
        ],
        quiz: [
          { q: 'How many linked views minimum are needed to uniquely identify a 3D feature?', opts: ['Always one view', 'At least two aligned views', 'At least six views'], ans: 1, exp: 'One view shows only two dimensions; at least two linked views define 3D shape.' },
          { q: 'What is the most reliable way to verify a 3D model built from a blueprint?', opts: ['Change its color', 'Compare its V, H, and W projections against the original drawing', 'Count mouse clicks'], ans: 1, exp: 'Comparing all three orthographic views immediately reveals any missed step or slot.' },
          { q: 'Where should you start when reading an unfamiliar mechanical blueprint?', opts: ['Title block, overall dimensions, and base solid', 'Smallest chamfers', 'Deleting centerlines'], ans: 0, exp: 'Understanding the part name, bounds, and base solid sets the right context.' }
        ]
      }
    },
    kz: {
      1: {
        title: 'Инженерлік графиканың негіздері',
        subtitle: 'Инженерлер тілі: идея мен эскизден дәл сызбаға дейін',
        intro: 'Инженерлік графика — техниканың халықаралық графикалық тілі. Оның көмегімен инженерлер мен сәулетшілер кез келген бұйымның дәл пішінін, өлшемдерін және құрылымын жеткізеді. Бұл тарауда сызбаның қарапайым суреттен айырмашылығын және кеңістіктік ойлауды дамыту жолдарын үйренесіз.',
        concepts: [
          { term: 'Инженерлік графика', def: 'Сызба геометриясы мен техникалық сызу ережелерін (МЕСТ / ISO) біріктіретін пән.' },
          { term: 'Сызба', def: 'Бұйымды жасау және бақылау үшін қажетті барлық дәл проекциялар мен өлшемдерді қамтитын құжат.' },
          { term: 'Техникалық сурет', def: 'Идеяны жылдам түсіндіру үшін қолмен аксонометрияда пропорцияны сақтай отырып салынған көлемді бейне.' },
          { term: 'Эскиз', def: 'Сызу құралдарынсыз қолмен, бірақ проекциялық байланыс пен дәл өлшемдерді сақтап орындалған уақытша сызба.' },
          { term: 'Кеңістіктік ойлау', def: 'Көлемді нысанды X, Y, Z өстерінде ойша елестету және жазық проекцияларды 3D-пішінге айналдыру қабілеті.' }
        ],
        theory: [
          'Көркем сурет заттың әсері мен перспективасын ғана береді — оған қарап станокта дәл бөлшек жасау мүмкін емес, өйткені перспектива нақты өлшемдерді бұрмалайды.',
          'Техникалық сызба бірыңғай стандарттар (БҚКЖ / МЕСТ) бойынша салынады. Әр сызық, үзік, бағыттама және сан нақты мағына береді, сондықтан сызбаны әлемнің кез келген инженері бірдей оқиды.',
          'Инженерлік графика екі негізгі дағдыны қалыптастырады: 3D-нысаннан жазық сызба жасау және жазық сызбаны оқып 3D-модель құру.'
        ],
        remember: 'Сызбада кездейсоқ сызық болмайды: тұтас қалың сызық — көрінетін контур, үзік сызық — жасырын элемент, нүктелі үзік сызық — симметрия өсі.',
        important: 'Сызбаның басты құндылығы — бірмәнділік: дайын сызба бойынша бөлшек автордың қосымша түсіндіруінсіз дәл жасалуы тиіс.',
        examples: [
          { title: '1-мысал: Кронштейннің эскизі мен жұмыс сызбасы', body: 'Идея талқылау кезінде инженер 2 минутта 3D-сурет салады, ал өндіріске үш көрінісі мен дәл өлшемдері (80×40×50 мм, Ø12) бар жұмыс сызбасын береді.' },
          { title: '2-мысал: Төлке (втулка) сызбасын оқу', body: 'Үстіңгі көріністегі Ø40 және Ø20 шеңберлер мен алдыңғы көріністегі ішкі үзік сызықтар оның іші қуыс цилиндр екенін бірден көрсетеді.' }
        ],
        steps: [
          { action: 'Бейненің мақсатын анықтаңыз', tool: 'Есепті талдау', placement: 'Жылдам 3D-эскиз бе әлде нақты жұмыс сызбасы ма — таңдаңыз', check: 'Дәл миллиметрлер мен ішкі ойықтар қажет пе, тексеріңіз', why: 'Мақсат проекция түрін анықтайды.' },
          { action: 'Затты қарапайым денелерге бөліңіз', tool: 'Ойша декомпозиция', placement: 'Негізін (параллелепипед), шығыңқы бөліктерін (цилиндр, призма) және ойықтарды бөліп алыңыз', check: 'Барлық элементтер ескерілгенін тексеріңіз', why: 'Кез келген күрделі тетік 5–6 базалық денеден тұрады.' },
          { action: 'X, Y, Z координаталар жүйесін белгілеңіз', tool: 'Кеңістік өстері', placement: 'X — ұзындық, Y — тереңдік, Z — биіктік бағытында', check: 'Өстер өзара 90° бұрыш жасайды', why: 'Бірыңғай жүйе барлық көріністерді 3D-модельмен байланыстырады.' }
        ],
        mistakes: [
          { mistake: 'Перспектива мен сызбаны шатастыру', cause: 'Алыс қырларды көкжиекке қарай кішірейтіп салу.', fix: 'Ортогональ проекцияда параллель қырлар әрдайым параллель қалады.' },
          { mistake: 'Жасырын элементтерді елемеу', cause: 'Тек сыртқы пішінді салу.', fix: 'Ішкі тесіктер мен ойықтарды үзік сызықпен немесе тілікпен көрсетіңіз.' }
        ],
        applications: 'Машина жасау, сәулет, құрылыс, өнеркәсіптік дизайн, авиация, робототехника және 3D-басып шығаруда кеңінен қолданылады.',
        tryYourself: 'Үстеліңіздегі кез келген затты қарапайым фигураларға бөліп елестетіңіз, содан кейін «Фигуралар» бөлімінен 3D-модельдермен салыстырыңыз.',
        summary: [
          'Инженерлік графика — жобалаудың стандартталған әмбебап тілі.',
          'Сызбада перспективалық бұрмалау жоқ және нақты өлшемдер беріледі.',
          'Кеңістіктік ойлау 2D-сызбадан 3D-модельге еркін өтуге мүмкіндік береді.'
        ],
        quiz: [
          { q: 'Жұмыс сызбасы көркем суреттен немен ерекшеленеді?', opts: ['Түрлі-түсті бояуымен', 'Қатаң проекция ережелері, МЕСТ стандарттары және дәл өлшемдерімен', 'Тек компьютерде салынуымен'], ans: 1, exp: 'Сызба МЕСТ стандарттарына сай орындалады және өндіріске қажетті барлық дәл өлшемдерді береді.' },
          { q: 'Техникалық сурет дегеніміз не?', opts: ['1:100 масштабты жоспар', 'Қолмен аксонометрияда пропорцияны сақтап салынған көрнекі 3D-бейне', 'Бөлшектің фотосуреті'], ans: 1, exp: 'Техникалық сурет көлемді пішінді жылдам түсіндіру үшін қолмен аксонометрияда салынады.' },
          { q: 'Күрделі тетікті түсінуді қай тәсіл жеңілдетеді?', opts: ['Тетікті қарапайым геометриялық денелерге бөлу', 'Көрінбейтін қырларды өшіру', 'Өстерден бас тарту'], ans: 0, exp: 'Күрделі пішінді призма, цилиндр сияқты қарапайым денелерге бөлу — басты әдіс.' }
        ]
      },
      2: {
        title: 'Сызу құралдары және безендіру',
        subtitle: 'МЕСТ стандарттары: сызық түрлері, қалыңдығы, масштаб және пішімдер',
        intro: 'Ұқыпты сызба стандарттардың арқасында бірден оқылады. Бұл тарауда сызу құралдарын, стандартты қағаз пішімдерін (А4–А0), масштаб ережелерін және МЕСТ 2.303 сызық түрлерін меңгересіз.',
        concepts: [
          { term: 'Сызба пішімі (А4–А0)', def: 'Стандартты парақ өлшемдері: А4 — 210×297 мм, А3 — 297×420 мм, А2 — 420×594 мм.' },
          { term: 'Негізгі жазу (Штамп)', def: 'Оң жақ төменгі бұрыштағы (185×55 мм) кесте: тетік атауы, масштаб, материал және авторлар.' },
          { term: 'Масштаб', def: 'Сызбадағы бейненің нақты өлшемге қатынасы: 1:1 (нақты), 1:2 (кішірейту), 2:1 (үлкейту).' },
          { term: 'Негізгі сызық қалыңдығы S', def: 'Тұтас қалың сызықтың ені (0,5–1,4 мм); қалған сызықтар соған қарай есептеледі.' }
        ],
        theory: [
          'Қолмен сызуда сызғыш, 45° және 30°/60° бұрыштықтар, циркуль және әртүрлі қаттылықтағы қарындаштар (2H — жіңішке, HB/B — қалың контур) қолданылады.',
          'МЕСТ 2.303 бойынша тұтас қалың сызық (S) көрінетін контурды, тұтас жіңішке (S/3) өлшемдер мен штрихтауды, үзік сызық (S/2) көрінбейтін контурды, ал нүктелі үзік сызық симметрия өстерін көрсетеді.',
          'Рамка сол жақтан 20 мм (тігу үшін), қалған үш жағынан 5 мм қалдырып сызылады. Ең басты ереже: масштаб парақтағы суретті ғана өзгертеді, ал өлшем сандары ӘРДАЙЫМ нақты миллиметрмен жазылады!'
        ],
        remember: 'Масштаб қандай болса да (1:2 немесе 5:1), өлшем сызығының үстінде әрқашан бөлшектің НАҚТЫ өлшемі (мм) жазылады.',
        important: 'Негізгі контур (S) өлшем сызықтарынан (S/3) 2–3 есе қалың болуы шарт — сызбаның оқылуы осы контрастқа байланысты.',
        examples: [
          { title: '1-мысал: 240 мм тетікті А4 парағына орналастыру', body: '1:2 масштабында кесінді парақта 120 мм болып сызылады, бірақ өлшем саны «240» деп жазылады.' },
          { title: '2-мысал: Фланец сызбасындағы сызықтар', body: 'Сыртқы контур 0,8 мм, өстер 0,3 мм нүктелі үзік, жасырын ойық 0,35 мм үзік сызықпен салынады.' }
        ],
        steps: [
          { action: 'Рамка мен негізгі жазуды сызыңыз', tool: 'Сызғыш және HB қарындаш', placement: 'Сол жақтан 20 мм, қалған жақтардан 5 мм шегініңіз', check: 'Бұрыштар дәл 90° болуы керек', why: '20 мм өріс альбомға тігу үшін қажет.' },
          { action: 'Жіңішке көмекші сызықтар салыңыз', tool: '2H қарындаш', placement: 'Симметрия өстері мен көріністердің габариттерін белгілеңіз', check: 'Қағазға із қалдырмай оңай өшіріледі', why: 'Қателерді соңғы жүргізуге дейін түзетуге мүмкіндік береді.' },
          { action: 'Контурды бастырып жүргізіңіз', tool: 'HB/B қарындаш', placement: 'Алдымен шеңберлер мен доғалар, содан кейін түзулер', check: 'Қалың және жіңішке сызықтардың айырмасын тексеріңіз', why: 'Доғалардан бастау түйісуді тегіс етеді.' }
        ],
        mistakes: [
          { mistake: 'Барлық сызықты бірдей қалыңдықта сызу', cause: 'Бір қарындашпен біркелкі басып сызу.', fix: 'Контурды қалың (S), өлшемдер мен өстерді жіңішке (S/3) жүргізіңіз.' },
          { mistake: 'Масштабталған санды өлшем ретінде жазу', cause: '1:2 масштабында нақты өлшемді 2-ге бөліп жазу.', fix: 'Өлшем сызығына әрдайым нақты өлшемді жазыңыз.' }
        ],
        applications: 'Зауыттарда, жобалау бюроларында, сәулет шеберханаларында және AutoCAD, SolidWorks, КОМПАС-3D жүйелерінде міндетті.',
        tryYourself: '«Сызбалар альбомын» ашып, бірінші беттегі рамканы, штампты және сызық түрлерінің айырмашылығын қараңыз.',
        summary: [
          'Пішімдер (А4–А0), рамка (20/5/5/5 мм) және негізгі жазу құжаттаманы біріздендіреді.',
          'МЕСТ 2.303 әр сызық түрі мен қалыңдығын нақты бекітеді.',
          'Масштаб бейне көлемін ғана өзгертеді, өлшем санын өзгертпейді.'
        ],
        quiz: [
          { q: 'Альбомға тігу үшін парақтың сол жағынан қанша мм қалдырылады?', opts: ['5 мм', '10 мм', '20 мм'], ans: 2, exp: 'МЕСТ 2.301 бойынша сол жақ өріс әрқашан 20 мм.' },
          { q: 'Ұзындығы 100 мм тетік 1:2 масштабында сызылса, өлшем саны қанша болады?', opts: ['50', '100', '200'], ans: 1, exp: 'Өлшем саны әрқашан нақты өлшемге (100 мм) тең.' },
          { q: 'Симметрия өстері қандай сызықпен көрсетіледі?', opts: ['Үзік сызық', 'Жіңішке нүктелі үзік сызық', 'Толқынды сызық'], ans: 1, exp: 'Симметрия өстері мен центрлер жіңішке нүктелі үзік сызықпен сызылады.' }
        ]
      },
      3: {
        title: 'Геометриялық салулар',
        subtitle: 'Нүкте, түзу, кесінді мен бұрышты бөлу, параллельдік, перпендикуляр және түйісулер',
        intro: 'Күрделі тетіктерді сызбас бұрын геометриялық салулардың негізгі әліппесін меңгеру қажет. Циркуль мен сызғыш арқылы бөлу және тегіс түйісулер математикалық дәлдік береді.',
        concepts: [
          { term: 'Нүкте, түзу, кесінді', def: 'Нүкте — орынды, түзу — шексіз қысқа жолды, кесінді — екі нүкте арасын білдіреді.' },
          { term: 'Параллель түзулер (a ∥ b)', def: 'Бір жазықтықта жататын және ешқашан қиылыспайтын түзулер.' },
          { term: 'Перпендикуляр түзулер (a ⊥ b)', def: 'Дәл 90° тік бұрышпен қиылысатын түзулер.' },
          { term: 'Орта перпендикуляр', def: 'Кесіндінің дәл ортасынан 90° бұрышпен өтетін түзу.' },
          { term: 'Түйісу (Сопряжение)', def: 'Бір сызықтың екінші сызыққа R радиусты доға арқылы сынықсыз тегіс өтуі.' }
        ],
        theory: [
          'Сызғышпен өлшеу 0,5–1 мм қателік жинайды, ал циркульмен салу дәл нәтиже береді. AB кесіндісін қақ бөлу үшін A және B нүктелерінен R > AB/2 бірдей радиуспен доғалар жүргізіледі.',
          'Кесіндіні кез келген тең бөлікке (мысалы 5 немесе 7) бөлу үшін Фалес теоремасы қолданылады: сүйір бұрышпен көмекші сәуле жүргізіп, тең қадамдар салынып, параллель түзулер жүргізіледі.',
          'Кез келген тегіс түйісу үшін алдымен 3 нүкте табылады: түйісу центрі O және екі жанасу нүктесі T1 мен T2.'
        ],
        remember: 'Түйісу алгоритмі: алдымен O ЦЕНТРІН, содан кейін T1 және T2 ЖАНАСУ НҮКТЕЛЕРІН тауып, соңында ғана R доғасын жүргізіңіз!',
        important: 'Параллель түзулерді сызу үшін бұрыштықты қозғалмайтын сызғыш бойымен жылжытыңыз.',
        examples: [
          { title: '1-мысал: Бұрышты қақ бөлу (биссектриса)', body: 'Бұрыш төбесінен доға салып B және C белгіленеді, олардан тең доғалар қиылысқан D нүктесі арқылы биссектриса өтеді.' },
          { title: '2-мысал: Тік бұрышты R=20 мм доғамен түйістіру', body: 'Екі қабырғадан 20 мм қашықтықта параллельдер жүргізіліп O центрі табылады, перпендикулярлар T1 және T2 нүктелерін береді.' }
        ],
        steps: [
          { action: 'AB негізгі кесіндісін сызыңыз', tool: 'Сызғыш және 2H қарындаш', placement: 'Жұмыс өрісінің ортасына көлденең орналастырыңыз', check: 'A және B ұштары нақты белгіленген', why: 'Циркуль инесінің тайып кетуін болдырмайды.' },
          { action: 'Қиылысатын көмекші доғалар жүргізіңіз', tool: 'Циркуль', placement: 'Радиусты AB/2-ден үлкен етіп A және B нүктелерінен доға салыңыз', check: 'Екі доғаның радиусы бірдей болуы керек', why: 'Қиылысу нүктелері дәл 90° перпендикуляр береді.' },
          { action: 'Қиылысу нүктелерін қосып тексеріңіз', tool: 'Сызғыш және бұрыштық', placement: 'Жоғарғы және төменгі қиылысуды қосыңыз', check: 'Бұрыш 90° және екі жартысы тең', why: 'Өлшеусіз дәл орта перпендикуляр алынады.' }
        ],
        mistakes: [
          { mistake: 'Жанасу нүктелерін таппай доға салу', cause: 'Көз мөлшерімен доғаны келтіру.', fix: 'Әрдайым O центрінен перпендикуляр түсіріп T1, T2 нүктелерін табыңыз.' },
          { mistake: 'Радиусты тым кіші алу', cause: 'R < AB/2 болғанда доғалар қиылыспайды.', fix: 'Радиусты кесіндінің шамамен 2/3 бөлігіндей алыңыз.' }
        ],
        applications: 'Автокөлік шанақтары, тісті дөңгелектер, кронштейндер мен сәулет аркаларын жобалауда қолданылады.',
        tryYourself: '«Тәжірибе» → «Сызу жаттығулары» бөліміне өтіп, R радиусын өзгерте отырып доғалар түйісуін орындаңыз.',
        summary: [
          'Циркуль мен сызғыш арқылы салу жоғары математикалық дәлдік береді.',
          'Фалес теоремасы кесіндіні кез келген тең бөлікке бөледі.',
          'Дәл түйісу: Центр O → Жанасу нүктелері T1, T2 → Доға R.'
        ],
        quiz: [
          { q: 'AB кесіндісіне орта перпендикуляр салу үшін доғалар радиусы қандай болуы керек?', opts: ['AB/2-ден кіші', 'Бірдей және AB/2-ден үлкен', 'Әртүрлі'], ans: 1, exp: 'R > AB/2 бірдей радиустары екі симметриялы қиылысу нүктесін береді.' },
          { q: 'Түйісу доғасын жүргізер алдында нені табу міндетті?', opts: ['Тек радиусты', 'Түйісу центрі O және жанасу нүктелері T1, T2', 'Ауданын'], ans: 1, exp: 'O центрі мен T1, T2 нүктелері тегіс өту шекарасын анықтайды.' },
          { q: 'Кесіндіні 7 тең бөлікке бөлу үшін қай теорема қолданылады?', opts: ['Пифагор теоремасы', 'Фалес теоремасы (параллель түзулер)', 'Косинустар теоремасы'], ans: 1, exp: 'Көмекші сәуледегі тең бөліктер арқылы жүргізілген параллельдер кесіндіні тең бөледі.' }
        ]
      },
      4: {
        title: 'Негізгі жазық геометриялық фигуралар',
        subtitle: 'Үшбұрыштар, тіктөртбұрыштар, шеңберлер, доғалар және дұрыс көпбұрыштар',
        intro: 'Көлемді дененің әрбір жағы мен сызбадағы жазық пішін үшбұрыш, квадрат, шеңбер, доға және дұрыс көпбұрыштардан тұрады.',
        concepts: [
          { term: 'Шеңбер және доға', def: 'Шеңбер — центрден R қашықтықтағы тұйық қисық; доға — шеңбердің бөлігі.' },
          { term: 'Радиус (R) және Диаметр (Ø)', def: 'R — центрден шетке дейін; Ø = 2R. Толық шеңберлер Ø, доғалар R белгісімен беріледі.' },
          { term: 'Дұрыс көпбұрыш', def: 'Барлық қабырғалары мен бұрыштары тең көпбұрыш (мысалы, бұранда басының алтыбұрышы).' },
          { term: 'Сырттай сызылған шеңбер', def: 'Көпбұрыштың барлық төбелерінен өтетін шеңбер.' }
        ],
        theory: [
          'Әрбір шеңберге өзара перпендикуляр екі центрлік нүктелі үзік өс жүргізіледі; олар центрде штрихтармен қиылысып, контурдан 2–5 мм шығып тұруы керек.',
          'Дұрыс алтыбұрыштың ерекше қасиеті: оның қабырғасы сырттай сызылған шеңбер радиусына тең (a = R). Сондықтан циркульмен радиусты 6 рет белгілеу жеткілікті!',
          'Белгілеулер: □ — квадрат (□40), Ø — толық шеңбер диаметрі (Ø50), R — доға радиусы (R15).'
        ],
        remember: 'Дұрыс алтыбұрыштың қабырғасы әрдайым сырттай сызылған шеңбер радиусына тең (a = R)!',
        important: 'Шеңбер өстері центрде штрихтармен қиылысып, контурдан 2–5 мм шығып тұруы тиіс.',
        examples: [
          { title: '1-мысал: М16 гайкасы үшін алтыбұрыш салу', body: 'Ø28 (R=14 мм) шеңбер сызып, вертикаль өстің полюстерінен R=14 мм қадаммен 6 төбені белгілеп қосамыз.' },
          { title: '2-мысал: Үш қабырғасы бойынша үшбұрыш (60, 50, 40)', body: '60 мм табанның ұштарынан 50 және 40 мм доғалар қиылысуы үшінші төбені бірмәнді бекітеді.' }
        ],
        steps: [
          { action: 'Симметрия өстерін сызыңыз', tool: 'Сызғыш және 2H қарындаш', placement: '90° бұрышпен қиылысатын нүктелі үзік өстер жүргізіңіз', check: 'Центрде ұзын штрихтар қиылысады', why: 'Циркуль инесіне дәл тірек береді.' },
          { action: 'Сырттай сызылған шеңбер сызыңыз', tool: 'Циркуль', placement: 'O центрінен R радиусты шеңбер жүргізіңіз', check: 'Екі өс бойынша диаметрді тексеріңіз', why: 'Барлық төбелердің тең қашықтығын қамтамасыз етеді.' },
          { action: 'Шеңберді бөліп төбелерді қосыңыз', tool: 'Циркуль және сызғыш', placement: 'Алтыбұрыш үшін R қадамын салыңыз', check: 'Барлық қабырғалар тең', why: 'Бұрыштардың қисаюын болдырмайды.' }
        ],
        mistakes: [
          { mistake: 'Шеңберге центрлік өстер сызбау', cause: 'Центрді белгілемей шеңбер салу.', fix: 'Әр шеңберді екі перпендикуляр өстен бастаңыз.' },
          { mistake: 'Ø мен R белгілерін шатастыру', cause: 'Толық шеңберге R қою.', fix: 'Толық шеңберге Ø, доғаға R қойылады.' }
        ],
        applications: 'Металл профильдері, фланецтер, гайкалар мен бұрандалар, көпір фермалары және лазерлік кесу.',
        tryYourself: 'Тек циркуль мен сызғышпен R=30 мм дұрыс алтыбұрыш сызып, барлық қабырғасы 30 мм екенін тексеріңіз.',
        summary: [
          'Жазық фигуралар көпбұрыштар мен қисық сызықты пішіндерге бөлінеді.',
          'Толық шеңберлер Ø, доғалар R, квадраттар □ белгісімен беріледі.',
          'Дұрыс алтыбұрыш қабырғасы радиусқа тең (a = R).'
        ],
        quiz: [
          { q: 'R радиусты шеңберге іштей сызылған дұрыс алтыбұрыш қабырғасы неге тең?', opts: ['R / 2', 'R радиусына тең', '2 × R'], ans: 1, exp: 'Алтыбұрыш 60° теңқабырғалы үшбұрыштардан тұрады, сондықтан a = R.' },
          { q: 'ТОЛЫҚ шеңбер өлшемі қандай белгімен көрсетіледі?', opts: ['R', 'Ø (диаметр)', '□'], ans: 1, exp: 'Толық шеңбер әрқашан Ø диаметрімен белгіленеді.' },
          { q: 'Неліктен үшбұрыш көпір фермаларының негізі болып табылады?', opts: ['Бояу оңай', 'Үшбұрыш — қабырғалары өзгермейінше пішіні өзгермейтін қатаң фигура', 'Бұрышы ең көп'], ans: 1, exp: 'Үшбұрыш — геометриялық ең берік, деформацияланбайтын фигура.' }
        ]
      },
      5: {
        title: 'Көлемді геометриялық денелер',
        subtitle: 'Көпжақтар (куб, призма, пирамида, тетраэдр) және айналу денелері (цилиндр, конус, сфера)',
        intro: 'Жазықтықтан көлемге өту — инженерлік графиканың маңызды кезеңі. Бұл тарауда 8 негізгі 3D-денені, олардың жақтарын, төбелері мен қырларын зерттейсіз.',
        concepts: [
          { term: 'Жақ (Face)', def: 'Көпжақты шектейтін жазық көпбұрыш (кубта 6 квадрат жақ бар).' },
          { term: 'Қыр (Edge)', def: 'Екі көршілес жақтың қиылысу сызығы (кубта 12 қыр).' },
          { term: 'Төбе (Vertex)', def: 'Үш немесе одан көп қырдың түйісу нүктесі (кубта 8 төбе).' },
          { term: 'Көпжақ', def: 'Тек жазық жақтармен шектелген дене: куб, параллелепипед, призма, пирамида, тетраэдр.' },
          { term: 'Айналу денесі', def: 'Жазық фигураны өс айналасында айналдырудан пайда болған дене: цилиндр, конус, сфера.' }
        ],
        theory: [
          'Кез келген дөңес көпжақ үшін Эйлер формуласы орындалады: Т − Қ + Ж = 2 (Төбе − Қыр + Жақ = 2). Куб: 8 − 12 + 6 = 2. Тетраэдр: 4 − 6 + 4 = 2.',
          'Призманың екі параллель табаны және тіктөртбұрышты бүйір жақтары бар. Пирамиданың бір табаны және бір төбеде түйісетін үшбұрышты жақтары бар.',
          'Айналу денелерінің айналу өсі болады. Үстіңгі көріністе цилиндр, конус және сфера үшеуі де шеңбер болып көрінеді, бірақ алдыңғы көріністе — тіктөртбұрыш, үшбұрыш және шеңбер.'
        ],
        remember: 'Эйлер формуласы: Төбе − Қыр + Жақ = 2. Куб: 8−12+6=2. Төртбұрышты пирамида: 5−8+5=2.',
        important: 'Цилиндр, конус және сфераның алдыңғы көрінісіндегі шеткі сызықтар — қисық беттің шекаралық жасаушылары.',
        examples: [
          { title: '1-мысал: Үшбұрышты призма мен төртбұрышты пирамида', body: 'Призмада 5 жақ, 9 қыр, 6 төбе; пирамидада 5 жақ, 8 қыр, 5 төбе және үстіңгі көріністе диагональдар көрінеді.' },
          { title: '2-мысал: Цилиндр, конус және сфера проекциялары', body: 'Үстінен бәрі шеңбер, ал алдынан цилиндр — тіктөртбұрыш, конус — үшбұрыш, сфера — шеңбер.' }
        ],
        steps: [
          { action: 'Дене класын анықтаңыз', tool: 'Топологиялық талдау', placement: 'Көпжақ па әлде айналу денесі ме — ажыратыңыз', check: 'Шеңберлі көрініс көбіне айналу денесін білдіреді', why: 'Айналу өсінің қажеттігін анықтайды.' },
          { action: 'Жақ, төбе және қыр санын тексеріңіз', tool: '3D Фигуралар инспекторы', placement: 'Модельді 360° айналдырып қараңыз', check: 'Эйлер формуласын тексеріңіз', why: 'Артқы жақтарды жіберіп алмауға көмектеседі.' },
          { action: 'Габариттік өлшемдерді беріңіз', tool: 'Өлшемдер панелі', placement: 'Параллелепипедке W×D×H, цилиндр/конусқа Ø және H, сфераға тек Ø', check: 'Өлшемдер толық және қайталанбайды', why: 'Дененің пішінін толық бекітеді.' }
        ],
        mistakes: [
          { mistake: 'Призма мен пирамиданы шатастыру', cause: 'Екеуінде де үшбұрышты жақтар болуы мүмкін.', fix: 'Призманың екі табаны бар; пирамида бір төбеге жиналады.' },
          { mistake: 'Пирамиданың үстіңгі көрінісінде диагональдарды ұмыту', cause: 'Тек квадрат табанды салу.', fix: 'Бүйір қырлардың төбеге қосылатын диагональдарын міндетті түрде сызыңыз.' }
        ],
        applications: 'Біліктер мен құбырлар — цилиндр; өтпелер — конус; подшипник шарлары — сфера; арқалықтар мен корпустар — параллелепипед.',
        tryYourself: '«Фигуралар» бөлімін ашып, Куб, Пирамида, Цилиндр және Сфераны 3D-де айналдырып сипаттамаларын салыстырыңыз.',
        summary: [
          '3D-денелер көпжақтарға және айналу денелеріне бөлінеді.',
          'Көпжақтар Эйлер формуласына (Т − Қ + Ж = 2) бағынады.',
          '8 базалық денені білу кез келген күрделі тетікті модельдеуге мүмкіндік береді.'
        ],
        quiz: [
          { q: 'Кубта неше жақ, қыр және төбе бар?', opts: ['4 жақ, 6 қыр, 4 төбе', '6 жақ, 12 қыр, 8 төбе', '8 жақ, 12 қыр, 6 төбе'], ans: 1, exp: 'Кубтың 6 квадрат жағы, 12 қыры және 8 төбесі бар.' },
          { q: 'Қай фигураны катеті арқылы айналдырғанда конус пайда болады?', opts: ['Тіктөртбұрыш', 'Тікбұрышты үшбұрыш', 'Жарты шеңбер'], ans: 1, exp: 'Тікбұрышты үшбұрышты катетінен айналдырғанда конус түзіледі.' },
          { q: 'Үстінен шеңбер, алдынан тіктөртбұрыш болып көрінетін дене?', opts: ['Конус', 'Сфера', 'Цилиндр'], ans: 2, exp: 'Тік цилиндр үстінен шеңбер, алдынан тіктөртбұрыш береді.' }
        ]
      },
      6: {
        title: 'Проекциялар және заттардың көріністері',
        subtitle: 'V, H және W жазықтықтарындағы үш көрініс 3D-нысанды қалай толық сипаттайды',
        intro: 'Бір ғана жазық көрініс көлемді пішінді толық бере алмайды. Сондықтан инженерлік графикада өзара байланысқан үш негізгі проекция (көрініс) қолданылады.',
        concepts: [
          { term: 'Проекция', def: 'Кеңістіктегі заттан түсірілген сәулелер арқылы жазықтықта алынған бейне.' },
          { term: 'Алдыңғы көрініс (V — фронталь)', def: 'Басты көрініс; ұзындық (X) пен биіктікті (Z) көрсетеді.' },
          { term: 'Үстіңгі көрініс (H — горизонталь)', def: 'Тікелей үстінен қарағандағы бейне; ұзындық (X) пен тереңдікті (Y) көрсетеді.' },
          { term: 'Сол жақ көрініс (W — профиль)', def: 'Сол жақтан қарағандағы бейне; тереңдік (Y) пен биіктікті (Z) көрсетеді.' },
          { term: 'Проекциялық байланыс', def: 'H көрінісі дәл V астында (ортақ X), W көрінісі дәл V оң жағында (ортақ Z) орналасады.' }
        ],
        theory: [
          'Тетікті мөлдір шыны кубтың ішіне қойып, алдынан, үстінен және сол жағынан параллель сәуле түсірсек, үш қабырғада V, H, W көріністері пайда болады.',
          'Әр көрініс екі өлшемді береді: V — X пен Z; H — X пен Y; W — Y пен Z. Үшеуі бірге барлық нүктенің X, Y, Z координатасын дәл бекітеді.',
          'Сызбаны оқу дегеніміз — үш көріністегі элементтерді байланыс сызықтары арқылы бірге талдау.'
        ],
        remember: 'V және H — ортақ ҰЗЫНДЫҚ (X). V және W — ортақ БИІКТІК (Z). H және W — ортақ ТЕРЕҢДІК (Y).',
        important: 'Көріністер саны ең аз, бірақ пішінді толық түсінуге жеткілікті болуы тиіс.',
        examples: [
          { title: '1-мысал: Бір көрініс неге жеткіліксіз', body: 'V көрінісіндегі 60×40 тіктөртбұрыш пластина да, цилиндр де болуы мүмкін; тек H көрінісіндегі шеңбер оның цилиндр екенін дәлелдейді.' },
          { title: '2-мысал: Өтпелі ойықты табу', body: 'V көрінісіндегі ойық H көрінісінде бүкіл тереңдікке созылған үзік сызықтармен сәйкес келеді.' }
        ],
        steps: [
          { action: 'Басты көріністі (V) таңдаңыз', tool: '3D пішін талдауы', placement: 'Көрінетін элементтер ең көп, үзік сызықтар ең аз жақты таңдаңыз', check: 'Негізгі пішін бірден түсінікті', why: 'Сызбаны оқуды жеңілдетеді.' },
          { action: 'Үстіңгі көріністі (H) түсіріңіз', tool: 'Вертикаль байланыс сызықтары', placement: 'V қырларынан тік төмен сәуле түсіріңіз', check: 'H ені V еніне дәл тең', why: 'X координатасын сақтайды.' },
          { action: 'Сол жақ көріністі (W) теңестіріңіз', tool: 'Горизонталь байланыс сызықтары', placement: 'V-дан оңға қарай көлденең сәуле жүргізіңіз', check: 'Биіктіктер дәл сәйкес келеді', why: 'Сатылардың биіктік қатесін болдырмайды.' }
        ],
        mistakes: [
          { mistake: 'Сол жақ көріністі басты көріністің сол жағына салу', cause: 'Атауын тура мағынада түсіну.', fix: 'МЕСТ 2.305 бойынша сол жақ көрініс (W) басты көріністің ОҢ жағында орналасады.' },
          { mistake: 'Проекциялық байланысты бұзу', cause: 'Көріністерді парақтың кез келген жеріне салу.', fix: 'H әрқашан дәл V астында, W дәл V оң жағында болуы керек.' }
        ],
        applications: 'Машина жасау және сәулет сызбаларының негізі (қасбет = V, қабат жоспары = H).',
        tryYourself: '«Тәжірибе» → «Проекциялар зертханасын» ашып, 3D-тетікті айналдыра отырып V, H, W көріністерін бақылаңыз.',
        summary: [
          'Үш көрініс (V, H, W) 3D-нысанды жазықтықта толық сипаттайды.',
          'Көріністер X, Y, Z координаталары бойынша қатаң байланысқан.',
          'Сызбаны оқу барлық көріністі бірге талдауды талап етеді.'
        ],
        quiz: [
          { q: 'Үстіңгі көрініс (H) қай екі өлшемді көрсетеді?', opts: ['Ұзындық (X) және Биіктік (Z)', 'Ұзындық (X) және Тереңдік (Y)', 'Тереңдік (Y) және Биіктік (Z)'], ans: 1, exp: 'Үстінен қарағанда ұзындық (X) пен тереңдік (Y) көрінеді.' },
          { q: 'V және W көріністерінің ортақ координатасы қайсы?', opts: ['Биіктік (Z)', 'Ұзындық (X)', 'Тек радиус'], ans: 0, exp: 'Алдыңғы және сол жақ көріністер бір деңгейде жатады — ортақ биіктік Z.' },
          { q: 'МЕСТ 2.305 бойынша үстіңгі көрініс (H) қайда орналасады?', opts: ['Басты көрініс үстінде', 'Дәл басты көрініс астында', 'Оң жағында'], ans: 1, exp: 'Үстіңгі көрініс H әрқашан басты көрініс V астында орналасады.' }
        ]
      },
      7: {
        title: 'Ортогональ проекциялау (Монж әдісі)',
        subtitle: 'Үш жазықтық, 45° тұрақты түзу және екі көрініс бойынша үшіншісін салу',
        intro: 'Гаспар Монж әзірлеген ортогональ проекциялау — техникалық сызудың басты әдісі. Бұл тарауда Монж эпюрін және 45° түзуі арқылы үшінші көріністі салуды үйренесіз.',
        concepts: [
          { term: 'Ортогональ проекциялау', def: 'Барлық проекциялаушы сәулелер жазықтыққа дәл 90° бұрышпен түсетін параллель проекция.' },
          { term: 'Монж эпюрі', def: 'H және W жазықтықтарын V жазықтығымен беттестіре жаю арқылы алынған кешенді сызба.' },
          { term: '45° тұрақты түзуі', def: 'Тереңдікті (Y) H көрінісінен W көрінісіне өлшеусіз ауыстыратын биссектриса.' },
          { term: 'Көрінбейтін контур', def: 'Алдыңғы қабырға тасасында қалған қырлар — үзік сызықпен көрсетіледі.' }
        ],
        theory: [
          'Жазықтыққа параллель кез келген жақ бұрмалаусыз нақты өлшемімен бейнеленеді.',
          'H жазықтығын төмен, W жазықтығын оңға жайғанда Y өсі екі бағытқа бөлінеді. H-тан көлденең сәуле 45° түзуіне тиіп, тік жоғары W-ға көтеріледі.',
          'W көрінісіндегі әр нүкте V-дан келетін биіктік (Z) пен H-тан 45° арқылы келетін тереңдіктің (Y) қиылысында орналасады.'
        ],
        remember: 'W көрінісіндегі нүкте = V-дан көлденең сәуле (Z) + H-тан 45° арқылы сәуле (Y)!',
        important: 'Байланыс сызықтары мен 45° түзуі жіңішке (S/3) сызықпен жүргізіледі.',
        examples: [
          { title: '1-мысал: Сатылы тіректің сол жақ көрінісі', body: 'V-дан биіктіктерді, H-тан 45° арқылы ойық енін ауыстырып W пішіні мен үзік сызығын аламыз.' },
          { title: '2-мысал: Көлбеу жақ (қиық)', body: 'V-дағы 45° көлбеу сызық H пен W көріністерінде тіктөртбұрыш болып көрінеді.' }
        ],
        steps: [
          { action: 'Өстер мен 45° түзуін жүргізіңіз', tool: '45° бұрыштық және 2H', placement: 'X, Z өстері мен төменгі оң бөлікке 45° сәуле сызыңыз', check: 'Тік бұрыш дәл қақ бөлінеді', why: 'Y тереңдігін дәл ауыстырады.' },
          { action: 'W габариттерін ауыстырыңыз', tool: 'Байланыс сәулелері', placement: 'V-дан оңға, H-тан 45° арқылы жоғары сәуле жүргізіңіз', check: 'W шекарасы Z пен Y өлшеміне тең', why: 'Сол жақ көріністің нақты шегін береді.' },
          { action: 'Көрінетін және жасырын сызықтарды сызыңыз', tool: 'HB және 2H', placement: 'Ашық қырларды тұтас, жабық ойықтарды үзік сызықпен жүргізіңіз', check: 'V және H-пен салыстырыңыз', why: 'Жасырын арналарды жіберіп алмау үшін.' }
        ],
        mistakes: [
          { mistake: 'Жасырын ойықтардың үзік сызығын ұмыту', cause: 'Тек сыртқы контурды сызу.', fix: 'V және H-тағы әр ойықтың W-дағы орнын тексеріңіз.' },
          { mistake: 'W көрінісінде алдыңғы және артқы қабырғаны шатастыру', cause: 'Жаю бағытын шатастыру.', fix: 'Тетіктің алдыңғы жағы (H асты) W көрінісінің ОҢ жағында болады!' }
        ],
        applications: 'Барлық CAD жүйелерінде (SolidWorks, КОМПАС-3D, AutoCAD) автоматты сызба жасау негізі.',
        tryYourself: '«Проекциялар зертханасында» SCAN OBJECT батырмасын басып, 45° Монж эпюрінің салынуын көріңіз.',
        summary: [
          'Перпендикуляр сәулелер параллель жақтардың нақты өлшемін сақтайды.',
          '45° түзуі Y тереңдігін H-тан W-ға дәл ауыстырады.',
          'Үшінші көрініс екі көріністен түсірілген сәулелер қиылысынан алынады.'
        ],
        quiz: [
          { q: 'Монж эпюріндегі тұрақты түзу қандай бұрышпен жүргізіледі?', opts: ['30°', '45°', '60°'], ans: 1, exp: '45° тұрақты түзуі Y тереңдігін H-тан W-ға ауыстырады.' },
          { q: 'Ортогональ проекцияда сәулелер жазықтыққа қандай бұрышпен түседі?', opts: ['45°', '90° (перпендикуляр)', 'Бір нүктеден'], ans: 1, exp: 'Ортогональ проекцияда параллель сәулелер 90° бұрышпен түседі.' },
          { q: 'Қабырға тасасындағы ішкі ойық W көрінісінде қалай сызылады?', opts: ['Тұтас қалың', 'Үзік сызықпен', 'Сызылмайды'], ans: 1, exp: 'Жасырын контурлар міндетті түрде үзік сызықпен көрсетіледі.' }
        ]
      },
      8: {
        title: 'Аксонометрия және изометрия',
        subtitle: 'Көлемді бейне: 120° өстер, изометриялық куб, сопақша (овал) және цилиндр',
        intro: 'Тікбұрышты изометрия перспективалық бұрмалаусыз барлық үш өлшемді бір суретте көрнекі көрсетеді.',
        concepts: [
          { term: 'Аксонометрия', def: '3D-нысанды X, Y, Z өстерімен бірге бір жазықтықта көрнекі бейнелеу.' },
          { term: 'Тікбұрышты изометрия', def: 'Барлық үш өс арасы 120° және өстер бойынша масштаб бірдей (1:1) аксонометрия.' },
          { term: 'Изометриялық овал (эллипс)', def: 'Изометриялық ромбқа іштей сызылған шеңбер бейнесі.' },
          { term: 'Перспективадан айырмашылығы', def: 'Изометрияда параллель қырлар ЕШҚАШАН түйіспейді, әрдайым параллель қалады.' }
        ],
        theory: [
          'Z өсі тік жоғары, ал X және Y өстері көлденеңнен төмен 30° бұрышпен жүргізіледі (өстер арасы дәл 120°).',
          'Өлшемдер тек X, Y, Z өстеріне параллель салынады.',
          'Кубтың жағындағы шеңбер изометрияда қабырғасы Ø болатын ромбқа іштей сызылған эллипске (овалға) айналады.'
        ],
        remember: 'Изометрияда: Z тік жоғары, X және Y көлденеңнен 30° (өстер арасы 120°). Параллель сызықтар параллель қалады!',
        important: 'Изометрияда кез келген шеңбер дөңгелек емес, ОВАЛ (эллипс) түрінде салынады!',
        examples: [
          { title: '1-мысал: 40×40×40 кубын изометрияда салу', body: 'X, Y, Z бойымен 40 мм өлшеп, параллель сызықтармен 3 көрінетін жақты тұйықтаймыз.' },
          { title: '2-мысал: Тік цилиндр Ø40, H=50', body: 'Төменгі және жоғарғы ромбтарға овалдар сызып, шеттерін тік жанамалармен қосамыз.' }
        ],
        steps: [
          { action: 'Изометриялық өстерді салыңыз', tool: '30°/60° бұрыштық', placement: 'Z тік жоғары, X пен Y төмен 30°', check: 'Өстер арасы 120°', why: 'Барлық қырдың бағытын береді.' },
          { action: 'Габариттік қорапты тұрғызыңыз', tool: '2H қарындаш', placement: 'X, Y, Z бойынша ені, тереңдігі, биіктігін салыңыз', check: 'Қарама-қарсы қырлар параллель', why: 'Күрделі тетіктерге дәл қаңқа береді.' },
          { action: 'Цилиндр мен тесіктерге овал салыңыз', tool: 'Циркуль (4 центр әдісі)', placement: 'Ø ромбын сызып 4 доғаны түйістіріңіз', check: 'Овал ромбтың 4 ортасына жанасады', why: 'Көлемдегі шеңбердің дұрыс пішінін береді.' }
        ],
        mistakes: [
          { mistake: 'Овал орнына циркульмен дөңгелек салу', cause: 'Салуды жеңілдетуге тырысу.', fix: 'Әрқашан изометриялық ромб пен эллипс салыңыз.' },
          { mistake: 'Қырлардың параллельдігін бұзу', cause: '30° бұрыштықсыз салу.', fix: 'Барлық X, Y, Z қырларын өстерге дәл параллель ұстаңыз.' }
        ],
        applications: 'Құрастыру нұсқаулықтары (IKEA), құбыр сұлбалары, сәулеттік кескіндер және 3D-графика.',
        tryYourself: '«3D-конструкторды» ашып, изометриялық торда сатылы құрылым жинаңыз.',
        summary: [
          'Изометрия перспективасыз көрнекі 3D-көрініс береді.',
          'X, Y, Z өстері 120° бұрышпен орналасады (X пен Y — 30°).',
          'Шеңберлер ромбқа іштей сызылған овал түрінде бейнеленеді.'
        ],
        quiz: [
          { q: 'Изометрияда X және Y өстері көлденеңнен қандай бұрышқа көлбеу?', opts: ['15°', '30°', '45°'], ans: 1, exp: 'X және Y көлденең сызықтан 30° төмен бағытталады.' },
          { q: 'Изометрияның перспективадан басты айырмашылығы?', opts: ['Изометрияда параллель қырлар әрқашан параллель қалады', 'Биіктік көрсетілмейді', 'Барлық сызық бір нүктеде түйіседі'], ans: 0, exp: 'Изометрияда параллель сызықтар түйіспейді.' },
          { q: 'Кубтың үстіңгі жағындағы шеңбер изометрияда неге айналады?', opts: ['Квадратқа', 'Ромбқа іштей сызылған овалға (эллипске)', 'Дөңгелекке'], ans: 1, exp: 'Жазықтық көлбеуіне байланысты шеңбер эллипс (овал) болып көрінеді.' }
        ]
      },
      9: {
        title: 'Өлшемдер және өлшем белгілеулері',
        subtitle: 'МЕСТ 2.307 ережелері: шығару және өлшем сызықтары, бағыттамалар, Ø, R, бұрыштар',
        intro: 'Өлшемсіз сызба бойынша тетік жасау мүмкін емес. МЕСТ 2.307 ережелері сызбаны таза, түсінікті және қатесіз етеді.',
        concepts: [
          { term: 'Шығару сызығы', def: 'Контурдан өлшем сызығына перпендикуляр жүргізілетін жіңішке сызық (бағыттамадан 1–5 мм шығады).' },
          { term: 'Өлшем сызығы', def: 'Екі ұшында бағыттамасы бар, контурдан 7–10 мм қашықтықтағы жіңішке сызық.' },
          { term: 'Өлшем саны', def: '«мм» жазылмайтын миллиметрдегі нақты өлшем (көлденең сызық үстінде, тік сызық сол жағында).' },
          { term: 'Габариттік өлшемдер', def: 'Тетіктің ең үлкен сыртқы ұзындығы, ені және биіктігі.' }
        ],
        theory: [
          'Барлық сызықтық өлшемдер «мм» жазбай-ақ миллиметрмен беріледі, бұрыштар ° белгісімен жазылады. Әр өлшем сызбада тек БІР рет қойылады.',
          'Кіші өлшемдер контурға жақын (10 мм), үлкен габариттік өлшемдер сыртқа қарай (+7–10 мм) қойылады — сонда сызықтар қиылыспайды.',
          'Белгілер: Ø — диаметр, R — радиус (тек бір бағыттама), □ — квадрат, s — қалыңдық, 2×45° — фаска.'
        ],
        remember: 'Әр өлшем тек БІР рет қойылады! Кіші өлшемдер тетікке жақын, габариттік өлшемдер сыртында.',
        important: 'Сандар көлденең сызық ҮСТІНДЕ, тік сызық СОЛ ЖАҒЫНДА жазылады.',
        examples: [
          { title: '1-мысал: Тесігі бар пластина өлшемдері', body: '80 және 50 габариттері, центр байламы 25×25, Ø16 тесік және R10 доғасы қиылысусыз қойылады.' },
          { title: '2-мысал: 2×45° фаска белгісі', body: 'Бір ғана «2×45°» жазуы екі өлшемді алмастырады.' }
        ],
        steps: [
          { action: 'Шығару сызықтарын жүргізіңіз', tool: '2H қарындаш', placement: 'Контур нүктелерінен 12–14 мм сыртқа шығарыңыз', check: 'Бағыттамадан 1–5 мм асып тұрады', why: 'Өлшем торын контурдан бөледі.' },
          { action: 'Өлшем сызықтары мен бағыттамаларды салыңыз', tool: 'Сызғыш және HB', placement: 'Алдымен кіші өлшемдер (10 мм), сосын габариттер (+8 мм)', check: 'Бағыттамалар дәл шығару сызығына тіреледі', why: 'Сызықтардың қиылысуын болдырмайды.' },
          { action: 'Сандар мен Ø, R, □ белгілерін жазыңыз', tool: 'Сызба қарпі', placement: 'Сызық үстінде 1 мм саңылаумен ортаға жазыңыз', check: 'Қайталанған өлшемдер мен «мм» жоқ', why: 'МЕСТ 2.307 талабына толық сай.' }
        ],
        mistakes: [
          { mistake: 'Бір өлшемді екі көріністе қайталау', cause: 'Екі рет жазып сақтану.', fix: 'Әр өлшемді ең анық көрінетін бір ғана көрініске қойыңыз.' },
          { mistake: 'Өлшем сызықтарының қиылысуы', cause: 'Үлкен өлшемді ішке қою.', fix: 'Кіші өлшемдерді ішке, габариттерді сыртқа қойыңыз.' }
        ],
        applications: 'ЧПУ станоктары, лазерлік кесу, құрылыс сметасы және 3D-басып шығару.',
        tryYourself: '«Сызбалар альбомында» «Өлшемдер» батырмасын қосып, өлшемдердің орналасуын зерттеңіз.',
        summary: [
          'Сызықтық өлшемдер «мм» жазылмай миллиметрмен беріледі.',
          'Әр өлшем бір рет қана, кішіден үлкенге қарай қойылады.',
          'Ø, R, □, s белгілері пішінді ықшам әрі дәл сипаттайды.'
        ],
        quiz: [
          { q: 'МЕСТ 2.307 бойынша бір өлшем сызбада неше рет қойылады?', opts: ['Әр көріністе', 'Тек бір рет', 'Кемінде екі рет'], ans: 1, exp: 'Өлшемдерді қайталауға тыйым салынады.' },
          { q: 'Бірінші өлшем сызығы контурдан қанша мм қашықтықта жүргізіледі?', opts: ['1–2 мм', '7–10 мм', '30–40 мм'], ans: 1, exp: 'Минималды арақашықтық — 7–10 мм.' },
          { q: 'Радиус (R) өлшем сызығында неше бағыттама болады?', opts: ['Екі', 'Доғаға тірелетін бір бағыттама', 'Болмайды'], ans: 1, exp: 'Радиус сызығы центрден доғаға бір бағыттамамен аяқталады.' }
        ]
      },
      10: {
        title: 'Тіліктер және қималар',
        subtitle: 'Тетіктің ішін көру: қиюшы жазықтық, 45° штрихтау және тіліктің қимадан айырмашылығы',
        intro: 'Ішкі қуыстар мен тесіктер көп болғанда үзік сызықтар шатасып кетеді. Ішкі құрылымды анық көрсету үшін тетікті ойша жазықтықпен тіледі.',
        concepts: [
          { term: 'Қима (Сечение)', def: 'ТЕК қиюшы жазықтықтың өзінде пайда болған фигура (артындағы бөлік көрсетілмейді).' },
          { term: 'Тілік (Разрез)', def: 'Қиюшы жазықтыққа түскен фигура ЖӘНЕ оның АРТЫНДА көрінетін бөліктер бірге бейнеленеді.' },
          { term: 'Штрихтау (45°)', def: 'Қиюшы жазықтық кескен тұтас металды көрсететін 45° жіңішке параллель сызықтар.' },
          { term: 'Қима сызығы (А–А)', def: 'Тілу орны мен қарау бағытын көрсететін үзілген жуан сызық пен бағыттамалар.' }
        ],
        theory: [
          'Тілік = Қима + жазықтық артында көрінетін бөлік. Қималар біліктер мен арқалықтардың көлденең пішініне, ал тіліктер іші қуыс төлкелер мен корпустарға қолданылады.',
          'Бос тесіктер мен арналар АҚ (штрихталмаған) қалады, тек тұтас қабырғалар 45° штрихталады.',
          'Симметриялы тетіктерде көріністің жартысын (сол жағын) тіліктің жартысымен (оң жағымен) біріктіруге болады.'
        ],
        remember: 'Тілік = қима + артындағы көрініс. Қима = ТЕК қиюшы жазықтықтағы фигура. Металл 45° штрихталады!',
        important: 'Ойша тілу ТЕК сол бір көрініске ғана қатысты — қалған көріністерде тетік бүтін қалады!',
        examples: [
          { title: '1-мысал: Фланецті төлке тілігі', body: 'Өс бойымен тілгенде ішкі сатылы тесік тұтас қалың сызыққа айналып, қабырғалары 45° штрихталады.' },
          { title: '2-мысал: Шпонка ойығы бар білік қимасы', body: 'Бір ғана шығарылған А–А қимасы ойық тереңдігін анық көрсетеді.' }
        ],
        steps: [
          { action: 'Қиюшы жазықтық орнын таңдаңыз', tool: 'Ішкі қуыстар талдауы', placement: 'Симметрия өсі немесе басты тесіктер ортасынан өткізіңіз', check: 'Ішкі арналар барынша ашылады', why: 'Бір тілікпен барлық құрылымды көрсетеді.' },
          { action: 'Ашылған контурды жүргізіңіз', tool: 'HB қарындаш', placement: 'Ашылған тесіктерді тұтас қалың сызыққа ауыстырыңыз', check: 'Бос тесік ішіне штрих түспейді', why: 'Тесік — бос кеңістік, ол штрихталмайды.' },
          { action: '45° штрихтау орындаңыз', tool: '45° бұрыштық және 2H', placement: 'Тек тұтас қабырғаларға 2–3 мм қадаммен жіңішке сызықтар жүргізіңіз', check: 'Бұрышы мен қадамы біркелкі', why: 'Қабырғаны бос қуыстан анық ажыратады.' }
        ],
        mistakes: [
          { mistake: 'Бос тесікті штрихтап жіберу', cause: 'Барлық тіктөртбұрышты тұтас штрихтау.', fix: 'Тек материал қабырғаларын штрихтаңыз; тесіктер ақ қалады.' },
          { mistake: 'Тілікте артық үзік сызықтарды қалдыру', cause: 'Ашылған контурларды тазаламау.', fix: 'Ашылған элементтер тұтас болады, артық үзіктер алынады.' }
        ],
        applications: 'Қозғалтқыштар, клапандар, редукторлар, ғимараттардың сәулеттік тіліктері және 3D CAD.',
        tryYourself: '«Сызбалар альбомында» 45° штрихтауы бар тілік беттерін ашып зерттеңіз.',
        summary: [
          'Тілік қиманы және оның артындағыны, ал қима тек жазықтықтағыны көрсетеді.',
          'Металл 45° штрихталады, бос тесіктер штрихталмайды.',
          'Жарты көрініс + жарты тілік симметриялы тетіктерде орын үнемдейді.'
        ],
        quiz: [
          { q: 'Тіліктің қимадан басты айырмашылығы неде?', opts: ['Айырмашылық жоқ', 'Тілікте жазықтыққа түскені де, артындағысы да көрсетіледі; қимада тек жазықтыққа түскені', 'Қима штрихталмайды'], ans: 1, exp: 'Қима тек қиюшы жазықтықтағы фигурамен шектеледі.' },
          { q: 'Металл бөлшектер тілігі қандай бұрышпен штрихталады?', opts: ['30°', '45°', '90°'], ans: 1, exp: 'МЕСТ 2.306 бойынша металл 45° бұрышпен штрихталады.' },
          { q: 'Қуыс төлке тілігінде не штрихталмай қалады?', opts: ['Металл қабырғалары', 'Ішкі бос тесік (арна)', 'Бүкіл сызба'], ans: 1, exp: 'Тек тұтас материал штрихталады, бос қуыстар ақ қалады.' }
        ]
      },
      11: {
        title: 'Күрделі және құрама нысандар',
        subtitle: 'Біріктіру (+) және азайту (−), сатылы тіректер, ойықтар мен тесіктер',
        intro: 'Нақты инженерлік тетіктер бірнеше қарапайым денелерден құралады. Бұл тарауда құрама 3D-тетіктерді кезең-кезеңімен жобалауды меңгересіз.',
        concepts: [
          { term: 'Пішінді декомпозициялау', def: 'Күрделі тетікті қарапайым денелер мен ойықтарға бөлу.' },
          { term: 'Біріктіру (Union / +)', def: 'Бір көлемді элементті екіншісіне қосу (фланец үстіне цилиндр орнату).' },
          { term: 'Азайту (Subtract / −)', def: 'Негізгі денеден ойық, тесік немесе фаска кесіп алу.' },
          { term: 'Өту сызығы', def: 'Екі түрлі беттің түйіскен жеріндегі сызық.' }
        ],
        theory: [
          'Кез келген күрделі тетік: Негізгі дене + Шығыңқы элементтер (+) − Ойықтар мен тесіктер (−).',
          'Құрастыруда өстік сәйкестік (соосность) пен базалық жаққа дәл бекіту аса маңызды.',
          'Біріктірілген екі жақ бір жазықтықта жатса, олардың арасындағы бөлу сызығы ЖОҒАЛАДЫ — біртұтас бет түзіледі.'
        ],
        remember: 'Күрделі тетік = База + Қосымша бөліктер (+) − Тесіктер мен ойықтар (−). Әрқашан ең үлкен негізден бастаңыз!',
        important: 'Бір жазықтықта жатқан біріккен жақтар арасында бөлу сызығы болмайды.',
        examples: [
          { title: '1-мысал: Фланецті төлке', body: '60×60×20 тақта + Ø36 цилиндр − Ø18 тесік = дайын машина жасау тетігі.' },
          { title: '2-мысал: Қатаңдық қабырғасы бар кронштейн', body: 'Г-тәрізді тірекке үшбұрышты призма қосу беріктікті еселеп арттырады.' }
        ],
        steps: [
          { action: 'Тірек негізін жасаңыз', tool: 'Guided Build / 3D-конструктор', placement: 'Z=0 жазықтығына W×D×H өлшемді блок қойыңыз', check: 'Негіз торда түзу тұр', why: 'Қалған бөліктерге база болады.' },
          { action: 'Сатылар мен цилиндрлерді қосыңыз', tool: 'Примитивтер панелі', placement: 'Үстіңгі бөлікті Z=H_негіз деңгейіне орталап орнатыңыз', check: '360° айналдырып саңылау жоқтығын тексеріңіз', why: 'Біртұтас конструкцияны қамтамасыз етеді.' },
          { action: 'Проекцияларды тексеріңіз', tool: 'V, H, W көріністері', placement: 'Өстер мен габариттер сәйкестігін бағалаңыз', check: 'Жасырын ойықтар үзік сызықпен көрінеді', why: 'Қателерді ерте анықтайды.' }
        ],
        mistakes: [
          { mistake: 'Бір жазықтықтағы жақтар арасына артық сызық салу', cause: 'Блоктарды біріктірмей бөлек сызу.', fix: 'Бір жазықтықтағы ішкі тігісті өшіріңіз.' },
          { mistake: 'Цилиндрдің өстік орталығын жоғалту', cause: 'Көз мөлшерімен орнату.', fix: 'Цилиндр өсін негіздің симметрия өстерімен беттестіріңіз.' }
        ],
        applications: 'SolidWorks, Fusion 360, КОМПАС-3D, Blender және 3D-басып шығарудың негізгі жұмыс принципі.',
        tryYourself: '«Тәжірибе» → «Guided Build» бөлімінде «Сатылы нысан» және «Цилиндрлік төлке» құрастыруын орындаңыз.',
        summary: [
          'Күрделі тетіктер примитивтерді қосу (+) және азайту (−) арқылы жасалады.',
          'Құрастыру әрқашан ірі негізгі денеден басталады.',
          'Бір жазықтықтағы жақтар тігіссіз бірігеді.'
        ],
        quiz: [
          { q: 'Күрделі құрама тетікті қай элементтен бастап құру дұрыс?', opts: ['Ұсақ тесіктерден', 'Ірі негізгі тірек денеден', 'Кездейсоқ фаскадан'], ans: 1, exp: 'Негізгі дене қалған бөліктерге базалық жазықтықтар береді.' },
          { q: '3D-модельде өтпелі тесік немесе ойық қай операциямен жасалады?', opts: ['Біріктіру (+)', 'Азайту (−)', 'Масштабтау'], ans: 1, exp: 'Тесіктер мен ойықтар көлемді азайту арқылы алынады.' },
          { q: 'Біртұтас тетіктегі екі жақ бір жазықтықта жатса, түйісу сызығы не болады?', opts: ['Қалың сызылады', 'Жоғалады (біртұтас жазықтыққа бірігеді)', 'Толқынды сызылады'], ans: 1, exp: 'Бір жазықтықтағы жақтар арасында бөлу қыры болмайды.' }
        ]
      },
      12: {
        title: 'Сызбадан 3D-модельге',
        subtitle: 'Қорытынды инженерлік цикл: сызбаны оқу, 3D-бейне, құрастыру және тексеру',
        intro: 'Соңғы тарау барлық білімді біріктіреді: үш көріністі сызбаны оқып, кеңістікте елестетіп, дәл 3D-модель жинап, оны кері проекция арқылы тексеру.',
        concepts: [
          { term: 'Сызбаны оқу', def: 'Жазық ортогональ көріністер бойынша дәл 3D-пішінді ойша қалпына келтіру.' },
          { term: 'Кеңістіктік синтез', def: 'V, H, W көріністеріндегі деректерді біріктіріп әр элемент пішінін анықтау.' },
          { term: '3D-модельді верификациялау', def: 'Жиналған 3D-модельдің V, H, W проекцияларын бастапқы сызбамен 100% салыстыру.' },
          { term: 'Қорытынды жоба', def: 'Толық дербес цикл: талдау → примитивтер → құрастыру → тексеру.' }
        ],
        theory: [
          '5 қадамды оқу алгоритмі: (1) негізгі жазу, (2) X×Y×Z габариттері, (3) негізгі дене пішіні, (4) әр элементті кемінде ЕКІ көрініс бойынша талдау, (5) біртұтас 3D-бейне құру.',
          'Ешқашан бір ғана көрініске қарап қорытынды жасамаңыз — тіктөртбұрыш цилиндр де, призма да, көлбеу жақ та болуы мүмкін.',
          'Дайын 3D-модельді дәл алдынан (V), үстінен (H) және сол жағынан (W) қарап бастапқы сызбамен тексеріңіз.'
        ],
        remember: 'Алтын ереже: әр элементтің 3D-пішінін кемінде ЕКІ байланысқан көрініс бойынша анықтап, дайын модельді V, H, W арқылы тексеріңіз!',
        important: 'Сыртқы пішінмен бірге X, Y, Z габариттері мен жасырын ойықтарды да міндетті түрде тексеріңіз.',
        examples: [
          { title: '1-мысал: Порталдық тіректі сызбадан құру', body: 'V көрінісінде П-тәрізді арка мен үшбұрышты төбе, H көрінісінде ойықтың үзік сызықтары — 3D-конструкторда 6 қадамда жиналады.' },
          { title: '2-мысал: Сынақтардағы қорытынды тексеру', body: '3D-тетікті айналдырып, төрт нұсқаның ішінен дәл сәйкес келетін ортогональ сызбаны таңдайсыз.' }
        ],
        steps: [
          { action: 'Габариттер мен базалық пішінді анықтаңыз', tool: 'V, H, W талдауы', placement: 'X, Y, Z шекараларын және басты тірек денені жазып алыңыз', check: 'Өлшемдер барлық көріністе үйлеседі', why: '3D-модельдің дәл масштабын береді.' },
          { action: 'Примитивтерден конструкция жинаңыз', tool: '3D-конструктор', placement: 'Негізді қойып, бағандар, сатылар немесе цилиндрлер қосыңыз', check: 'Оң жақтағы «Тірі проекцияларды» қараңыз', why: 'Сызбаны нақты 3D-нысанға айналдырады.' },
          { action: 'Үш көрініс бойынша кері тексеру жасаңыз', tool: 'Ортогональ салыстыру', placement: 'V, H, W көріністерін бастапқы тапсырмамен салыстырыңыз', check: 'Көрінетін және үзік сызықтар 100% сәйкес', why: 'Қорытынды жобаның қатесіздігін кепілдейді.' }
        ],
        mistakes: [
          { mistake: 'Бір ғана көрініске қарап пішінді болжау', cause: 'H және W көріністерін елемеу.', fix: 'Әр элемент үшін кемінде екі көріністі салыстырыңыз.' },
          { mistake: 'Ортогональ тексеруді өткізіп жіберу', cause: 'Тек изометриялық бұрыштан бағалау.', fix: 'Дайын 3D-модельді V, H, W ракурстарында тексеріңіз.' }
        ],
        applications: '«Сызба → 3D-модель → Верификация» циклі инженер-конструкторлар мен сәулетшілердің күнделікті жұмысы.',
        tryYourself: '«Тәжірибе» → «Сынақтар» бөлімінен өтіп, «3D-конструкторда» өз қорытынды жобаңызды жинап сақтаңыз!',
        summary: [
          'Сызбаны жүйелі оқыңыз: штамп → габарит → негіз → екі көрініс → 3D-синтез.',
          'Бір элементтің 3D-пішінін ешқашан бір ғана көріністен анықтамаңыз.',
          'V, H, W бойынша кері тексеру қатесіз нәтиже береді.'
        ],
        quiz: [
          { q: 'Элементтің 3D-пішінін дәл анықтау үшін кемінде неше байланысқан көрініс қажет?', opts: ['Бір көрініс жеткілікті', 'Кемінде екі байланысқан көрініс', 'Кемінде алты көрініс'], ans: 1, exp: 'Бір көрініс тек екі өлшемді береді; көлемді түсіну үшін кемінде екі көрініс қажет.' },
          { q: 'Сызба бойынша жиналған 3D-модельді тексерудің ең сенімді жолы?', opts: ['Түсін өзгерту', 'Модельдің V, H, W проекцияларын бастапқы сызбамен салыстыру', 'Шерту санын санау'], ans: 1, exp: 'Үш ортогональ көріністі салыстыру кез келген қатені бірден көрсетеді.' },
          { q: 'Таныс емес сызбаны оқуды неден бастау керек?', opts: ['Негізгі жазу, габариттік өлшемдер және базалық пішіннен', 'Ең ұсақ фаскадан', 'Өлшем сызықтарын өшіруден'], ans: 0, exp: 'Атауы, габариті және базалық денесі барлық бөлшектерді дұрыс түсінуге негіз береді.' }
        ]
      }
    }
  };

  // ---- 11 3D FIGURES TRANSLATIONS (KZ & EN) ----
  const FIGURES = {
    en: {
      cube: { name: 'Cube', faces: '6 squares', edges: 12, props: 'All edges equal, 90° angles. Euler: 8 − 12 + 6 = 2.', apps: 'Reference blocks, modular housings, projection drills.', desc: 'Regular hexahedron with equal square faces. Foundation for X, Y, Z coordinates.' },
      box: { name: 'Rectangular Prism', faces: '6 rectangles', edges: 12, props: 'Three independent sizes (X, Y, Z); opposite faces parallel and equal.', apps: 'Base plates, beams, bricks, device enclosures.', desc: 'Fundamental building block with independent width, depth, and height.' },
      prism: { name: 'Triangular Prism', faces: '5 (2 tri + 3 rect)', edges: 9, props: 'Two parallel triangular bases and three rectangular side faces.', apps: 'Stiffening ribs, machine guideways, roofs, optical prisms.', desc: 'Polyhedron with angled faces teaching foreshortening across views.' },
      pyramid: { name: 'Square Pyramid', faces: '5 (1 sq + 4 tri)', edges: 8, props: 'Four slanted edges meet at one apex; Top view shows two diagonals.', apps: 'Architectural roofs, hoppers, support tips, skylights.', desc: 'Square base tapering to a single apex centered over the diagonals.' },
      cylinder: { name: 'Cylinder', faces: '2 circles + curved', edges: '2 circles', props: 'Solid of revolution: circle on Top view, rectangle on Front & Left views.', apps: 'Shafts, axles, pipes, pistons, columns, bushings.', desc: 'Solid of revolution showing a circle from above and a rectangle from the front.' },
      cone: { name: 'Cone', faces: '1 circle + conical', edges: '1 circle', props: 'Right triangle rotated around a leg: triangle on Front view, circle with center dot on Top.', apps: 'Pipe reducers, lathe centers, nozzles, bevel gears.', desc: 'Solid of revolution with circular base and angled silhouette generators.' },
      sphere: { name: 'Sphere', faces: '1 spherical surface', edges: 0, props: 'Perfectly symmetric: all three orthographic views (V, H, W) are equal circles Ø.', apps: 'Ball bearings, ball joints, domes, pressure tanks.', desc: 'Projects as identical circles across all three orthographic planes.' },
      tetrahedron: { name: 'Tetrahedron', faces: '4 triangles', edges: 6, props: 'Simplest possible 3D polyhedron (4 − 6 + 4 = 2). Maximum structural rigidity.', apps: 'Space frames, geodesic domes, structural nodes.', desc: 'Four equilateral triangles—a classic spatial edge projection exercise.' },
      combined: { name: 'Combined Solids', faces: 'Flat + cylindrical', edges: 'Seams & axes', props: 'Union of a square flange and a coaxial cylinder with an internal bore.', apps: 'Flanged bushings, bearing housings, couplings.', desc: 'Combination of a prismatic base and cylindrical bosses.' },
      stepped: { name: 'Stepped Parts', faces: '10 flat faces', edges: 24, props: 'Multi-level support with steps testing 45° miter line alignment.', apps: 'Stepped supports, machine beds, stops, guide blocks.', desc: 'Multi-level support with steps and slots training 45° alignment rays.' },
      holed: { name: 'Parts with Holes', faces: 'Outer + inner', edges: 30, props: 'Includes a subtracted internal through-channel requiring dashed lines or sections.', apps: 'Brackets, valve bodies, mounting lugs.', desc: 'Bracket with an internal channel and hidden dashed contours.' }
    },
    kz: {
      cube: { name: 'Куб', faces: '6 квадрат', edges: 12, props: 'Барлық қыры тең, бұрыштары 90°. Эйлер: 8 − 12 + 6 = 2.', apps: 'Калибрлер, құрылыс блоктары, модульдік корпустар.', desc: 'Барлық жағы тең дұрыс алтыжақ. X, Y, Z координаталарын түсіну негізі.' },
      box: { name: 'Тікбұрышты параллелепипед', faces: '6 тіктөртбұрыш', edges: 12, props: 'Үш тәуелсіз өлшем (X, Y, Z); қарама-қарсы жақтары параллель.', apps: 'Тірек тақталар, арқалықтар, кірпіштер, құрылғы корпустары.', desc: 'Ені, тереңдігі және биіктігі бөлек берілетін негізгі құрылыс блогы.' },
      prism: { name: 'Үшбұрышты призма', faces: '5 (2 үшб. + 3 тікт.)', edges: 9, props: 'Екі параллель үшбұрышты табан және үш тіктөртбұрышты бүйір жақ.', apps: 'Қатаңдық қабырғалары, шатырлар, оптикалық призмалар.', desc: 'Көлбеу жақтары бар көпжақ; проекциялық қысқаруды үйретеді.' },
      pyramid: { name: 'Төртбұрышты пирамида', faces: '5 (1 квадр. + 4 үшб.)', edges: 8, props: '4 бүйір қыры бір төбеде түйіседі; үстіңгі көріністе диагональдар бар.', apps: 'Сәулеттік шатырлар, құйғыштар, тірек ұштары.', desc: 'Квадрат табаны және диагональ ортасына проекцияланатын төбесі бар дене.' },
      cylinder: { name: 'Цилиндр', faces: '2 шеңбер + цилиндр. бет', edges: '2 шеңбер', props: 'Айналу денесі: үстінен — шеңбер, алдынан және сол жағынан — тіктөртбұрыш.', apps: 'Біліктер, өстер, құбырлар, поршеньдер, төлкелер.', desc: 'Үстіңгі көрінісі шеңбер, алдыңғы көрінісі тіктөртбұрыш болатын айналу денесі.' },
      cone: { name: 'Конус', faces: '1 шеңбер + конустық бет', edges: '1 шеңбер', props: 'Тікбұрышты үшбұрышты айналдырудан түзіледі: алдынан — үшбұрыш, үстінен — шеңбер.', apps: 'Құбыр өтпелері, станок центрлері, саптамалар.', desc: 'Дөңгелек табаны және көлбеу жасаушылары бар айналу денесі.' },
      sphere: { name: 'Сфера', faces: '1 сфералық бет', edges: 0, props: 'Толық симметриялы: барлық үш көрінісі (V, H, W) бірдей Ø шеңберлер.', apps: 'Подшипник шарлары, шарлы тіректер, күмбездер.', desc: 'Барлық үш ортогональ проекцияда бірдей шеңбер болып көрінеді.' },
      tetrahedron: { name: 'Тетраэдр', faces: '4 үшбұрыш', edges: 6, props: '3D-дегі ең қарапайым көпжақ (4 − 6 + 4 = 2). Жоғары кеңістіктік беріктік.', apps: 'Кеңістіктік фермалар, геодезиялық күмбездер.', desc: 'Теңқабырғалы үшбұрыштардан тұратын төртжақ.' },
      combined: { name: 'Құрама нысандар', faces: 'Жазық + цилиндрлік', edges: 'Түйісулер мен өстер', props: 'Квадрат фланец пен өстес цилиндрдің бірігуі.', apps: 'Фланецті төлкелер, подшипник корпустары, муфталар.', desc: 'Призмалық негіз бен цилиндрлік сатылардың үйлесімі.' },
      stepped: { name: 'Сатылы тетіктер', faces: '10 жазық жақ', edges: 24, props: 'Көпдеңгейлі тірек; 45° байланыс сызықтарын оқуды дамытады.', apps: 'Сатылы тіректер, станиналар, бағыттаушы блоктар.', desc: 'Сатылары мен ойықтары бар көпдеңгейлі тірек.' },
      holed: { name: 'Тесігі бар тетіктер', faces: 'Сыртқы + ішкі', edges: 30, props: 'Ішкі өтпелі арнасы бар; үзік сызықтар немесе тілік қажет.', apps: 'Кронштейндер, клапан корпустары, бекітпелер.', desc: 'Ішкі арнасы мен көрінбейтін үзік контурлары бар кронштейн.' }
    }
  };

  // ---- 12 LESSONS TRANSLATIONS (KZ & EN) ----
  // Shares exact aligned quiz & theory concepts with each chapter so all 12 lessons are 100% localized!
  function getLocalizedLesson(les, lang) {
    if (lang === 'ru' || !TEXTBOOK[lang]) return les;
    const ch = TEXTBOOK[lang][les.chapterId];
    if (!ch) return les;
    return Object.assign({}, les, {
      topic: ch.title,
      title: ch.title,
      goal: ch.subtitle,
      why: ch.intro,
      what: ch.summary,
      blocks: [
        { h: ch.concepts[0] ? ch.concepts[0].term : '', p: ch.concepts[0] ? ch.concepts[0].def : '' },
        { h: ch.concepts[1] ? ch.concepts[1].term : '', p: ch.concepts[1] ? ch.concepts[1].def : '' }
      ],
      independentTask: ch.tryYourself,
      practice: {
        title: lang === 'en' ? `Practice: ${ch.title}` : `Тәжірибе: ${ch.title}`,
        difficulty: les.practice.difficulty,
        hintText: ch.remember,
        questions: ch.quiz.map(q => ({
          q: q.q,
          options: q.opts,
          correct: q.ans,
          explain: q.exp
        }))
      }
    });
  }

  function getLocalizedChapter(ch, lang) {
    if (lang === 'ru' || !TEXTBOOK[lang] || !TEXTBOOK[lang][ch.id]) return ch;
    return Object.assign({}, ch, TEXTBOOK[lang][ch.id]);
  }

  function getLocalizedFigure(fig, lang) {
    if (lang === 'ru' || !FIGURES[lang] || !FIGURES[lang][fig.id]) return fig;
    return Object.assign({}, fig, FIGURES[lang][fig.id]);
  }

  return {
    TEXTBOOK,
    FIGURES,
    getLocalizedChapter,
    getLocalizedLesson,
    getLocalizedFigure
  };
})();
