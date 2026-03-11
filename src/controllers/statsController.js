const db = require('../config/db');

exports.totalComplaints = async(req,res)=>{

 const result = await db.query(
 `SELECT COUNT(*) FROM complaints`
 );

 res.json(result.rows[0]);

};


exports.byDepartment = async(req,res)=>{

 const result = await db.query(

 `SELECT department,COUNT(*)
  FROM complaints
  GROUP BY department`

 );

 res.json(result.rows);

};


exports.byStatus = async(req,res)=>{

 const result = await db.query(

 `SELECT status,COUNT(*)
  FROM complaints
  GROUP BY status`

 );

 res.json(result.rows);

};