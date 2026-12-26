# Student Management API

A REST API built with Node.js and Express that manages students with full CRUD operations. Data is kept in memory, so it resets when the server restarts.



## Live Demo

Not deployed. The API runs locally on `http://localhost:3000`.

## Features

- Create, read, update, and delete students
- Update a whole student with `PUT`, or only some fields with `PATCH`
- Filter the list with `?course=` and `?search=`
- JSON responses with the right HTTP status codes (200, 201, 400, 404, 409, 500)
- Validation with clear error messages
- Handles missing students, invalid ids, broken JSON, duplicate emails, and unknown routes

## Built With

- Node.js
- Express.js

## Endpoints

| Method | Route | What it does | Success status |
|---|---|---|---|
| GET | `/students` | List all students (optional `?course=` and `?search=`) | 200 |
| GET | `/students/:id` | Get one student | 200 |
| POST | `/students` | Create a student | 201 |
| PUT | `/students/:id` | Replace all fields of a student | 200 |
| PATCH | `/students/:id` | Change some fields of a student | 200 |
| DELETE | `/students/:id` | Delete a student | 200 |

A student looks like this:

```json
{
  "id": 1,
  "name": "Hana Bekele",
  "email": "hana.bekele@example.com",
  "age": 21,
  "course": "Frontend Development"
}
```

## Status Codes

| Code | When |
|---|---|
| 200 | The request worked (read, update, delete) |
| 201 | A new student was created |
| 400 | Invalid id, invalid data, or broken JSON |
| 404 | The student or the route does not exist |
| 409 | A student with the same email already exists |
| 500 | Unexpected server error |

## Try It With curl

```bash
# list all
curl -i http://localhost:3000/students

# get one
curl -i http://localhost:3000/students/1

# create
curl -i -X POST http://localhost:3000/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Liya Mersha","email":"liya@example.com","age":20,"course":"Data Science"}'

# update some fields
curl -i -X PATCH http://localhost:3000/students/1 \
  -H "Content-Type: application/json" \
  -d '{"age":22}'

# delete
curl -i -X DELETE http://localhost:3000/students/1

# a student that does not exist (404)
curl -i http://localhost:3000/students/99
```

## Project Structure

```
student-management-api/
├── package.json
├── README.md
├── .gitignore
├── screenshots/
└── src/
    ├── server.js          starts the server
    ├── app.js             middleware, routes, 404 and error handlers
    └── routes/
        └── students.js    all student routes, validation, and data
```

## Getting Started

```bash
git clone https://github.com/diro25/student-management-api.git
cd student-management-api
npm install
npm start
```

The server runs on `http://localhost:3000`. Use `npm run dev` to restart automatically when a file changes.

## What I Learned

- How Express middleware runs in order: JSON parsing, routes, the 404 handler, and the error handler last
- How to organize routes with `express.Router` and check an `:id` once with `router.param`
- How to choose the right HTTP status code for each situation
- How to validate input and return clear error messages
- How to test an API with curl

## Future Improvements

- Store the students in a database (PostgreSQL or MongoDB)
- Add authentication
- Add automated tests
- Add pagination to the list

## Author

**Diriba**

- GitHub: [@diro25](https://github.com/diro25)


## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).