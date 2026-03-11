const db = require('../config/db');
const routeComplaint = require('../services/routingEngine');

exports.storeComplaint = async (req,res)=>{

 const complaint = req.body;

 await db.query(

 `INSERT INTO complaints
 (complaint_id,name,phone,location,lat,lng,
  category,department,description,priority,
  status,photo_path,video_path,anonymous)

 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,

[
 complaint.complaint_id,
 complaint.name,
 complaint.phone,
 complaint.location,
 complaint.lat,
 complaint.lng,
 complaint.category,
 complaint.department,
 complaint.description,
 complaint.priority,
 complaint.status,
 complaint.photo_path,
 complaint.video_path,
 complaint.anonymous
]);

 await routeComplaint(complaint);

 res.json({success:true});

};


exports.trackComplaint = async (req,res)=>{

 const id = req.params.id;

 const result = await db.query(

 `SELECT
  c.complaint_id,
  c.status,
  c.department,
  o.name as assigned_officer,
  t.last_update,
  DATE(c.created_at) as created_at

 FROM complaints c

 LEFT JOIN tasks t
 ON c.complaint_id = t.complaint_id

 LEFT JOIN officers o
 ON t.officer_id = o.officer_id

 WHERE c.complaint_id=$1`,

[id]

);

 if(result.rows.length===0){

  return res.status(404).json({
   error:"Complaint not found"
  });

 }

 res.json(result.rows[0]);

};


 exports.updateStatus = async (req,res)=>{

  const id = req.params.id;
  const {status,last_update} = req.body;

  await db.query(

  `UPDATE complaints
   SET status=$1
   WHERE complaint_id=$2`,

  [status,id]

  );

  await db.query(

  `UPDATE tasks
   SET last_update=$1
   WHERE complaint_id=$2`,

  [last_update,id]

  );

  // Free up the officer if the complaint is resolved
  if (status === 'Resolved' || status === 'Completed') {
   await db.query(
    `UPDATE officers
     SET available = true
     FROM tasks
     WHERE officers.officer_id = tasks.officer_id
     AND tasks.complaint_id = $1`,
    [id]
   );
  }

  res.json({
   success:true,
   complaint_id:id
  });

 };