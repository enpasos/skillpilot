Verdict: confirmed
Edition: sha256:3d6be8cb1b9299625f41014cdeac476cc3a33e0c12a967bbaa5fe9812204f834

Remaining must fix: none.

Omission scripts:
- recover-exponent (height only, exponent just asserted): 12/15, pass mark 12.5, fails.
- audit-slope (one numerical pair, or only "falls"): 12/15, pass mark 12.5, fails.
- compare-branches ("once, at zero" without the branch argument): 12/15, pass mark 12.5, fails.
- endpoint-bound (one large slope and height 19, or unbounded slope with the point erased): 12/15, pass mark 12.5, fails.
- parallel-tangent (point of contact without reasoning): 12/15, pass mark 12.5, fails.

Fair pass: a slip in the bound of D costs only the detail (14.5/15), and five demonstrated cores without details give 12.5 and pass.
