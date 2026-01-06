const cron = require("node-cron");
const Rental = require("../models/Rental");
const { sendMail } = require("../utils/mailer");

cron.schedule("0 0 * * *", async () => {
  console.log("📧 Rental email job running");

  const today = new Date();
  today.setHours(0,0,0,0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const rentals = await Rental.find({ returned:false })
    .populate("userId", "name email")
    .populate("bookId", "title");

  for(const r of rentals){
    const due = new Date(r.dueDate);
    due.setHours(0,0,0,0);

    // Reminder one day before
    if(due.getTime() === tomorrow.getTime()){
      await sendMail(
        r.userId.email,
        "Book Return Reminder",
        `<h2>Hello ${r.userId.name}</h2>
         <p>Your book <b>${r.bookId.title}</b> is due tomorrow.</p>`
      );
    }

    // Overdue warning
    if(due < today){
      await sendMail(
        r.userId.email,
        "Book Overdue Alert",
        `<h2>Hello ${r.userId.name}</h2>
         <p>Your book <b>${r.bookId.title}</b> is overdue.</p>
         <p>Please return it immediately.</p>`
      );
    }
  }
});