---
name: GuessTheNumber
tier: beginner
topics: useState, form elements
order: 110
---
Prop `targetNumber`. An input labeled `Guess the number`.

Once the input holds a valid number, show a status:

- `Cold`: off by more than 1000
- `Warm`: off by 100 to 1000
- `Hot`: off by less than 100
- `SUCCESS`: exact match
