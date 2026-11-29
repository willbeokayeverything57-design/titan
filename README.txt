LINEAR PROGRAMMING MODEL SOLVER – MS102

OPENING THE WEBSITE
1. Extract this ZIP file.
2. Open the extracted folder.
3. Double-click index.html, or open the folder in Visual Studio Code and use Live Server.

HOW TO ENTER A PROBLEM
Objective coefficients: 3, 4 means Max Z = 3X1 + 4X2.
Constraints: enter one per line, e.g.
2, -3 <= 5
4, 1 <= 3
You may enter integers, decimals, or fractions such as 3/4. Results are displayed as exact fractions.

WHAT THE SOLVER DOES
- Each of the four solvers has its own separate page, input fields, Solve button, result area, and Reset button.
- You can enter a different problem in LP Model, Graphical Method, Corner Principle, and Simplex Method.
- Running one solver does not run or change the results of the other solvers.
- Graphical Method and Corner Principle require exactly two decision variables.
- Simplex supports maximization, <= constraints, non-negative RHS, and non-negative variables.
- Simplex uses rational arithmetic and displays tableau iterations, pivot selection, ratios, and each row operation.

COURSE MATERIALS
All five supplied MS102 materials are in the materials folder and linked from the Modules page.
Module 1 covers linear programming formulation and graphical analysis.
Module 2 covers the simplex method: standard form, initial tableau, pivot column, pivot row, pivot, and pivotal elimination.
Module 3 covers Big M and Two-Phase methods. These are included as learning materials; this website's simplex calculator does not yet implement artificial-variable Big M/Two-Phase solving.
Module 4 covers duality and is provided as a download.
Module 5 is the LP Formulation and Review presentation.

REPLACING MEMBER PHOTOS
The anonymous placeholders are:
assets/members/member-1.svg through member-5.svg
Replace each file with your own photo. If using JPG or PNG, update the image filename in index.html too.

LOGO
Replace assets/uep-logo.png if you have a higher-resolution official logo.

IMPORTANT LIMITATIONS
This is a student learning project. The implemented Simplex solver is for maximization with <= constraints and non-negative RHS. It does not solve equality or >= constraints using Big M or Two-Phase yet. Verify class submissions against your instructor's examples.
