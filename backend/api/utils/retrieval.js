const sql = require("mssql");
const database = require("../config/database");

// ========================================
// A. PERSONAL CONTEXT RETRIEVAL
// ========================================

/**
 * Lấy thông tin cá nhân từ Journal, Profile, Baby
 */
module.exports.getPersonalContext = async (userId) => {
  if (!userId) return null;

  const pool = await database.connect();

  // 1. Lấy Journal gần nhất (7 ngày)
  const journal = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 3 
        Symptoms, 
        Mood, 
        Weight, 
        KickCount, 
        CreatedAt
      FROM Journal
      WHERE UserID = @UserID
      ORDER BY CreatedAt DESC
    `);

  // 2. Lấy Profile (thông tin thai kỳ)
  const profile = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT 
        PregnancyStartDate, 
        DueDate, 
        CurrentStage,
        DATEDIFF(WEEK, PregnancyStartDate, GETDATE()) as WeeksPregnant
      FROM Profile
      WHERE UserID = @UserID
    `);

  // 3. Lấy thông tin Baby (nếu có)
  const babies = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 2 
        FullName, 
        Gender, 
        BirthDate,
        DATEDIFF(MONTH, BirthDate, GETDATE()) as AgeInMonths
      FROM Baby
      WHERE UserID = @UserID AND IsDelete = 0
      ORDER BY BirthDate DESC
    `);

  return {
    journal: journal.recordset,
    profile: profile.recordset[0],
    babies: babies.recordset
  };
};

// ========================================
// B. KNOWLEDGE BASE RETRIEVAL
// ========================================

/**
 * Tìm kiếm trong Content table
 */
module.exports.searchContent = async (query) => {
  const pool = await database.connect();

  const keywords = query.toLowerCase()
    .split(" ")
    .filter(w => w.length > 2)
    .slice(0, 5);

  if (keywords.length === 0) return [];

  const likeConditions = keywords
    .map((_, i) => `(c.Title LIKE @Keyword${i} OR c.Description LIKE @Keyword${i})`)
    .join(" OR ");

  const request = pool.request();
  keywords.forEach((kw, i) => {
    request.input(`Keyword${i}`, sql.NVarChar(sql.MAX), `%${kw}%`);
  });

  const result = await request.query(`
    SELECT TOP 3
      c.Title as ContentTitle,        
      c.Description as ContentDesc,   
      cat.Title as CategoryName       
    FROM Content c
    JOIN Category cat ON c.CategoryID = cat.CategoryID
    WHERE (${likeConditions})
      AND c.IsActive = 1 
      AND c.IsDelete = 0
    ORDER BY c.CreatedAt DESC
  `);

  return result.recordset;
};

// ========================================
// C. VACCINE RETRIEVAL (✅ MỚI THÊM)
// ========================================

/**
 * Tìm kiếm thông tin vaccine
 */
module.exports.searchVaccine = async (query) => {
  const pool = await database.connect();

  const keywords = query.toLowerCase()
    .split(" ")
    .filter(w => w.length > 2)
    .slice(0, 5);

  if (keywords.length === 0) return [];

  const likeConditions = keywords
    .map((_, i) => `(v.VaccineName LIKE @Keyword${i} OR v.Pathogen LIKE @Keyword${i} OR v.Description LIKE @Keyword${i})`)
    .join(" OR ");

  const request = pool.request();
  keywords.forEach((kw, i) => {
    request.input(`Keyword${i}`, sql.NVarChar(sql.MAX), `%${kw}%`);
  });

  const result = await request.query(`
    SELECT TOP 5
      v.VaccineName,
      v.Pathogen,
      v.Description,
      v.Benefit,
      v.Contraindication
    FROM Vaccine v
    WHERE (${likeConditions})
      AND v.IsDelete = 0
  `);

  return result.recordset;
};

/**
 * Lấy lịch tiêm chủng cho mẹ (dựa trên tuần thai)
 */
module.exports.getVaccineScheduleForMom = async (userId) => {
  if (!userId) return [];

  const pool = await database.connect();

  // Lấy tuần thai hiện tại
  const profile = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT DATEDIFF(WEEK, PregnancyStartDate, GETDATE()) as WeeksPregnant
      FROM Profile
      WHERE UserID = @UserID
    `);

  if (!profile.recordset || profile.recordset.length === 0) return [];

  const weeksPregnant = profile.recordset[0].WeeksPregnant;

  // Lấy các vaccine nên tiêm ở tuần thai hiện tại (± 2 tuần)
  const result = await pool.request()
    .input("WeeksPregnant", sql.Int, weeksPregnant)
    .query(`
      SELECT 
        v.VaccineName,
        vs.AgeInWeeks as ScheduledWeek,
        vs.DoseNumber,
        vs.TotalDose,
        v.Description,
        v.Benefit
      FROM VaccineSchedule vs
      JOIN Vaccine v ON vs.VaccineID = v.VaccineID
      WHERE vs.TargetGroup = 'Mom'
        AND vs.AgeInWeeks BETWEEN (@WeeksPregnant - 2) AND (@WeeksPregnant + 4)
        AND v.IsDelete = 0
        AND vs.IsDelete = 0
      ORDER BY vs.AgeInWeeks, vs.DoseNumber
    `);

  return result.recordset;
};

/**
 * Lấy lịch tiêm chủng cho bé (dựa trên tháng tuổi)
 */
module.exports.getVaccineScheduleForBaby = async (userId) => {
  if (!userId) return [];

  const pool = await database.connect();

  // Lấy thông tin bé (lấy bé nhỏ nhất - gần đây nhất)
  const baby = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 1
        BabyID,
        DATEDIFF(MONTH, BirthDate, GETDATE()) as AgeInMonths
      FROM Baby
      WHERE UserID = @UserID AND IsDelete = 0
      ORDER BY BirthDate DESC
    `);

  if (!baby.recordset || baby.recordset.length === 0) return [];

  const ageInMonths = baby.recordset[0].AgeInMonths;

  // Lấy lịch tiêm chủng cho bé ở tháng tuổi hiện tại (± 1 tháng)
  const result = await pool.request()
    .input("AgeInMonths", sql.Int, ageInMonths)
    .query(`
      SELECT 
        v.VaccineName,
        vs.AgeInMonths as ScheduledMonth,
        vs.DoseNumber,
        vs.TotalDose,
        v.Description,
        v.Benefit
      FROM VaccineSchedule vs
      JOIN Vaccine v ON vs.VaccineID = v.VaccineID
      WHERE vs.TargetGroup = 'Baby'
        AND vs.AgeInMonths BETWEEN (@AgeInMonths - 1) AND (@AgeInMonths + 2)
        AND v.IsDelete = 0
        AND vs.IsDelete = 0
      ORDER BY vs.AgeInMonths, vs.DoseNumber
    `);

  return result.recordset;
};

/**
 * Lấy lịch sử tiêm chủng của user (mẹ + bé)
 */
module.exports.getVaccinationRecords = async (userId) => {
  if (!userId) return [];

  const pool = await database.connect();

  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT 
        v.VaccineName,
        vs.TargetGroup,
        vr.Status,
        vr.InjectedDate,
        vs.DoseNumber,
        vs.TotalDose,
        b.FullName as BabyName
      FROM VaccinationRecord vr
      JOIN VaccineSchedule vs ON vr.ScheduleID = vs.ScheduleID
      JOIN Vaccine v ON vs.VaccineID = v.VaccineID
      LEFT JOIN Baby b ON vr.BabyID = b.BabyID
      WHERE (vr.UserID = @UserID OR b.UserID = @UserID)
      ORDER BY vr.InjectedDate DESC
    `);

  return result.recordset;
};

/**
 * Kết hợp tất cả nguồn
 */
module.exports.retrieveAllRelevantInfo = async (userId, query) => {
  const [
    personalCtx,
    contentResults,
    vaccineInfo,
    vaccineScheduleMom,
    vaccineScheduleBaby,
    vaccineRecords
  ] = await Promise.all([
    this.getPersonalContext(userId),
    this.searchContent(query),
    this.searchVaccine(query),
    this.getVaccineScheduleForMom(userId),
    this.getVaccineScheduleForBaby(userId),
    this.getVaccinationRecords(userId)
  ]);

  return {
    personal: personalCtx,
    content: contentResults,
    vaccine: vaccineInfo,
    vaccineScheduleMom: vaccineScheduleMom,
    vaccineScheduleBaby: vaccineScheduleBaby,
    vaccineRecords: vaccineRecords
  };
};