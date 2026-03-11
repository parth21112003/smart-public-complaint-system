CREATE TABLE complaints (

 id SERIAL PRIMARY KEY,

 complaint_id VARCHAR(10) UNIQUE NOT NULL,

 name VARCHAR(100),
 phone VARCHAR(15),

 location TEXT,
 lat DECIMAL(10,7),
 lng DECIMAL(10,7),

 category VARCHAR(50),
 department VARCHAR(100),

 description TEXT,
 priority VARCHAR(10),

 status VARCHAR(20) DEFAULT 'Received',

 photo_path VARCHAR(255),
 video_path VARCHAR(255),

 anonymous BOOLEAN DEFAULT false,

 created_at TIMESTAMP DEFAULT NOW()

);


CREATE TABLE officers (

 officer_id SERIAL PRIMARY KEY,
 name VARCHAR(100),
 department VARCHAR(100),
 location VARCHAR(100),
 
 email VARCHAR(150) UNIQUE NOT NULL,
 phone VARCHAR(15),
 password VARCHAR(255) NOT NULL,

 available BOOLEAN DEFAULT true

);


CREATE TABLE tasks (

 task_id SERIAL PRIMARY KEY,

 complaint_id VARCHAR(10)
 REFERENCES complaints(complaint_id),

 officer_id INT
 REFERENCES officers(officer_id),

 status VARCHAR(20) DEFAULT 'Assigned',

 last_update TEXT,

 assigned_at TIMESTAMP DEFAULT NOW()

);