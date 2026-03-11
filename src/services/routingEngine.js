const db = require('../config/db');

async function routeComplaint(complaint){

 const officer = await db.query(

 `SELECT * FROM officers
  WHERE department=$1
  AND available=true
  LIMIT 1`,

 [complaint.department]

 );

 if(officer.rows.length > 0){

  const officerId = officer.rows[0].officer_id;

  await db.query(

   `INSERT INTO tasks (complaint_id,officer_id)
    VALUES ($1,$2)`,

   [complaint.complaint_id, officerId]

  );

  await db.query(

   `UPDATE officers
    SET available=false
    WHERE officer_id=$1`,

   [officerId]

  );

 }

}

module.exports = routeComplaint;