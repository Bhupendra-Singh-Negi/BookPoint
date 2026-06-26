import FineSetting from "../models/FineSetting.model.js";
import Issue from "../models/Issue.model.js";
import User from "../models/User.model.js";

const getLocalIsoDate = (value = new Date()) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getStartOfDay = (value) => new Date(new Date(value).setHours(0, 0, 0, 0));

const getDiffInDays = (targetDateString) =>
  Math.round(
    (getStartOfDay(targetDateString) - getStartOfDay(new Date())) / 86400000,
  );

const getOverdueUnits = (overdueDays, interval) => {
  if (overdueDays <= 0) return 0;
  const divisor = { week: 7, month: 30, year: 365 }[interval] || 1;
  return Math.ceil(overdueDays / divisor);
};

const calculateFine = (issue, fineRate = 10, fineInterval = "day") => {
  if (!issue || issue.fineCleared || issue.returnedOn) return 0;
  const overdueDays = Math.max(0, -getDiffInDays(issue.dueDate));
  return (
    getOverdueUnits(overdueDays, fineInterval) * fineRate +
    (Number(issue.manualFine) || 0)
  );
};

export const issueManualBooks = async (req, res) => {
  try {
    const { studentDetails, books } = req.body;
    if(!Array.isArray(books)||books.length==0){
        return res.status(400).json({
            success:false,
            message:"No Book were Entered"
        })
    }

    const student = await User.findOne({rollNo:studentDetails.rollNumber});
    if(!student){
        return res.status(400).json({
            success:false,
            message:"Student Not Found"
        })
    }

    const todayIso=getLocalIsoDate();
    const validBooks=books.filter(b=>b.title && b.bookCode && b.dueDate)
    if(validBooks.length===0){
        return res.status(400).json({
            success:false,
            message:"Please add at least one book with book title, book code and due date"
        })
    }

    const createdIssues = await Promise.all(validBooks.map(book => Issue.create({
      source: "manual",
      bookCode: book.bookCode.trim(),
      title: book.title.trim(),
      userEmail: student.email,
      userName: student.name,
      issuedOn: todayIso,
      dueDate: book.dueDate,
      returnedOn: null,
      fineRate: Number(book.fineRate ?? req.body.fineRate ?? 10),
      fineInterval: book.fineInterval ?? req.body.fineInterval ?? "day",
      manualFine: 0,
      fineCleared: false,
      clearedFineAmount: 0,
      department: studentDetails.department?.trim() || student.department || "General",
      stream: studentDetails.stream?.trim() || student.stream || "General",
      year: studentDetails.academicYear?.trim() || student.year || "1st Year",
      semester: studentDetails.semester?.trim() || student.semester || "Semester 1",
      rollNumber: studentDetails.rollNumber?.trim() || student.rollNo || "Not assigned",
      studentId: student.rollNo || `ST-${student._id.toString().slice(-4)}`
    })));
            
    return res.status(200).json({
        success:true,
        message:`${createdIssues.length} manual books issued successfully`,
        count:createdIssues.length,
        issues:createdIssues
    })
} catch (error) {
    console.log("Error on issue Manual Book: ", error.message);
    res.status(500).json({
        success:false,
        message:"Error on issue Manual Book",
        error:error.message
    })
}
};

// get all manual issues for admin
export const getIssues= async(req,res)=>{
    try {
        const issues= await Issue.find({}).sort({createdAt:-1})
        res.status(200).json({
            success:true,
            issues
        })
    } catch (error) {
        console.log("Error in get issue: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in get issue",
            error:error.message
        })
    }
}

// get all manual issues for student
export const getStudentIssues= async(req,res)=>{
    try {
        const issues= await Issue.find({userEmail:req.user.email.toLowerCase().trim()}).sort({createdAt:-1})
        res.status(200).json({
            success:true,
            issues
        })
    } catch (error) {
        console.log("Error in get student issue: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in get student issue",
            error:error.message
        })
    }
}

// return issue manual book
export const returnBook= async(req,res)=>{
    try {
        const issue= await Issue.findById(req.params.id);
        if(!issue){
             return res.status(404).json({
            message:"Issue record not found"
        })}
        if(issue.returnedOn){
            return res.status(400).json({
                message:"Book already returned"
            })
        }
        issue.returnedOn=getLocalIsoDate();
        await issue.save();
        res.status(200).json({
            success:true,
            message:"Book return successfully",
            issue
        })
    } catch (error) {
        console.log("Error in returning issue book: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in returning issue book",
            error:error.message
        })
    }
}

// apply manual fine
export const applyFine = async(req,res)=>{
    try {
        const fineAmount = Number(req.body.amount);
        if(Number.isNaN(fineAmoutn)){
            return res.status(400).json({
                success:false,
                message:"Invalid fine amount"
            })
        }

        const issue= await Issue.findById(req.params.id);
        if(!issue){
             return res.status(404).json({
            message:"Issue record not found"
        })}

        issue.manualFine=fineAmount;
        if(fineAmount>0) issue.fineCleared=false;
        await issue.save();

        res.status(200).json({
            success:false,
            message:"Manual fine applied successfully",
            issue
        })
    } catch (error) {
        console.log("Error in applying manual fine: ", error.message)
        return res.status(500).json({
            success:false,
            message:"Error in applying manual fine",
            error:error.message
        })
    }
}

// clear manual fine
export const clearFine= async(req,res)=>{
    try {
        const issue= await Issue.findById(req.params.id);
        if(!issue){
             return res.status(404).json({
            message:"Issue record not found"
        })}

        Object.assign(issue,{
            manualFine:0,
            fineCleared:true,
            clearedFineAmount: calculatedFine(issue, issue.fineRate, issue.fineInterval)
        })

        await issue.save();
        res.status(200).json({
            success:false,
            message:"Fine cleared manually successfully",
            issue
        })
    } catch (error) {
        console.log("Error in clearing fine manually: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in clearing fine manually",
            error:error.message
        })
    }
}
// get active fine setting
export const getFineSettings = async (req, res)=>{
    try {
        const settings = (await FineSetting.findOne({})) || (await FineSetting.create({amount:10, interval:"day"}))

        res.status(200).json({
            success:true,
            message:"Get fine setting successfully",
            settings
        })
    } catch (error) {
        console.log("Error in Get fine setting: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in Get fine setting",
            error:error.message
        })
    }
}

export const updateFineSettings = async (req, res)=>{
     try {
        const {amount, interval}= req.body;
        let settings= await FineSetting.findOne({})
        
        if(settings){
            if(amount!==undefined) settings.amount=Number(amount);
            
            if(interval!==undefined) settings.interval=interval;
            await settings.save();
        }
        else{
            settings= await FineSetting.create({
                amount:Number(amount)||10,
                interval:interval||"day"
            })
        }

        res.status(200).json({
            success:true,
            message:"Update fine setting successfully",
            settings
        })
    } catch (error) {
        console.log("Error in Update fine setting: ", error.message);
        res.status(500).json({
            success:false,
            message:"Error in Update fine setting",
            error:error.message
        })
    }
}