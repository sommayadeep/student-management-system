📚 Student Management System (SMS)

A complete web-based Student Management System designed to manage student data, attendance, academic performance, grades, and authentication in a secure and user-friendly dashboard.

🌐 Live Demo:
👉 https://student-management-system-0tmt.onrender.com

⸻

🚀 Features

🔐 Authentication
	•	Secure Login & Signup
	•	Password encryption (bcrypt)
	•	Role-based access for Students, Teachers, and Admins
	•	Session management & secure routes

🧑‍🎓 Student Dashboard
	•	Personal profile overview
	•	Subject-wise attendance
	•	Marks & grade view
	•	Academic performance charts (if added)

📝 Attendance Management
	•	Daily/subject-wise attendance tracking
	•	Automatic percentage calculation
	•	75% eligibility requirement
	•	Indicator for shortage of attendance
	•	“How many more classes needed to reach 75%” calculator

📊 Marks, Grades & Records
	•	Add/update marks for each subject
	•	Auto-calculated grade (A/B/C/D/F)
	•	Performance summary
	•	Export options (if implemented)

🛠 Admin Panel
	•	Add/manage students, teachers, subjects
	•	Track attendance & marks in a centralized dashboard
	•	Search/filter students
	•	Alerts for low attendance (<75%)

⸻

🏗 Tech Stack

Frontend
	•	HTML5, CSS3, JavaScript
	•	Responsive layout (Flexbox/Grid)

Backend
	•	Node.js / Express.js  (or your actual backend — edit if needed)
	•	Password hashing using bcrypt

Database
	•	MongoDB / MySQL / SQLite (update based on your project)

⸻

🗂 Folder Structure

/project
 ├── index.html
 ├── login.html
 ├── signup.html
 ├── student-dashboard.html
 ├── teacher-dashboard.html
 ├── admin-dashboard.html
 ├── styles/
 │    └── style.css
 │
 ├── js/
 │    ├── main.js
 │    ├── auth.js
 │    ├── attendance.js
 │    └── marks.js
 │
 ├── backend/
 │    ├── db_connect.js
 │    ├── register.js
 │    ├── login.js
 │    ├── attendance.js
 │    └── marks.js
 │
 ├── assets/
 │    ├── images/
 │    └── fonts/
 │
 └── README.md


⸻

⚙️ Setup Instructions

1️⃣ Clone the repository

git clone https://github.com/YOUR-USERNAME/student-management-system.git
cd student-management-system

2️⃣ Install dependencies

npm install

3️⃣ Configure environment

Create a .env file:

DB_URI=your_database_url
SECRET_KEY=your_secret_key

4️⃣ Start the server

npm start

5️⃣ Visit the application

http://localhost:3000


⸻

📌 Key Highlights
	•	Secure authentication system
	•	Fully modular file structure
	•	Automatic attendance calculation
	•	Grade & marks management
	•	Role-based dashboards
	•	Deployment ready
	•	Clean UI with responsive design

⸻

🖥 Live Deployment

The project is deployed using Render:

🔗 https://student-management-system-0tmt.onrender.com

⸻

📄 License

This project is open-source and available under the MIT License.

⸻

🤝 Contributing

Pull requests are welcome!
For major changes, please open an issue first to discuss what you’d like to improve.

⸻

