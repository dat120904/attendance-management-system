# 17. Luong Quy Trinh He Thong (Input -> Processing -> Output)

## 1. Tong quan luong nghiep vu dau vao - xu ly - dau ra

```text
[1. INPUT: Cau hinh & Nhan su]
  Settings (Ca lam viec, Ngay le, Chinh sach nghi phep, Phan quyen)
  Employee Management (Tao/Import nhan su, Gan Manager, Quy phep mac dinh)
        |
        v
[2. INPUT: Du lieu cham cong & Don tu]
  - Check-in / Check-out (Dashboard / Quick Check-in bang SDT + PIN)
    * Kiem tra: Ngay lam viec, Gio mo/dong ca, Ngay le, Don nghi da duyet
  - Leave Requests (Tao don / Luu nhap -> Gui duyet)
    * Kiem tra: So ngay lam viec thuc te (tru cuoi tuan & ngay le), So du phep, Trung lich, Dinh kem
        |
        v
[3. PROCESSING: Phe duyet & Dong bo du lieu]
  - Attendance Logs & Adjustments:
    * Check-out -> Tinh totalMinutes, overtimeMinutes, status (On Time / Late / Early Leave / Holiday / Weekend)
    * Gui yeu cau dieu chinh -> Thong bao Manager/HR -> Duyet/Tu choi -> Thong bao Employee
  - Leave Approval Workflow:
    * Pending Manager -> (Neu requireHrApproval = true) -> Pending HR -> Approved
    * Khi Approved: Tru remainingLeaveDays (neu Annual Leave) + Tao AttendanceLog (ON_LEAVE) cho tung ngay lam viec (khong tao trung ngay)
        |
        v
[4. OUTPUT: Dashboard, Tong hop cong & Xuat bao cao]
  - Dashboard: Thong ke thuc te theo quyen (Active/Present, Pending Leaves, Missing Check-out, Late, Department Breakdown)
  - Payroll Summaries:
    * Tao ky cong (Draft) -> Tinh standardHours theo workDays & holidays
    * Tinh workedHours, overtimeHours, paidLeaveHours, unpaidLeaveHours, missingHours
    * totalPayableHours = workedHours + paidLeaveHours (khong cong trung overtime)
    * Confirm (HR/Payroll/Admin) -> Lock (Payroll/Admin, chan neu con warning) -> Khoa AttendanceLog trong ky
    * Export Excel / PDF (Attendance Logs, Payroll Summaries, Employees) + Audit Log
```

## 2. Cac diem da chuan hoa de khop nghiep vu

1. **Dong bo cau hinh Leave Workflow & System Settings (`backend/src/server.ts`, `backend/src/auth.ts`)**:
   - `PUT /api/leave-workflow` va `PUT /api/settings` dong bo hai chieu giua `LeaveWorkflowConfig`, `SystemSetting` va cache tren RAM.
   - Nhan vien moi tao qua `POST /api/employees` hoac `POST /api/auth/register` nhan `remainingLeaveDays` theo `defaultAnnualLeaveDays` da cau hinh.
2. **Tinh ngay nghi phep & tao `ON_LEAVE` theo ngay lam viec (`backend/src/workflowLogic.ts`, `frontend/src/components/LeaveRequestsPage.tsx`)**:
   - `getWorkingDates` chi tinh cac ngay nam trong `workSchedules[0].workDays` va khong phai ngay le (`holidays`), tranh tru oan ngay phep cuoi tuan/ngay le va tranh thoi phong `paidLeaveHours` trong ky luong.
   - Khi duyet don nghi cuoi, backend bo qua neu ngay do da co `AttendanceLog` de tranh trung log; dong thoi chan check-in vao ngay da co nghi phep duoc duyet.
3. **Thong bao xuyen suot quy trinh (`backend/src/server.ts`)**:
   - Gui thong bao khi: gui don nghi phep (`Pending Manager`), yeu cau dieu chinh cong, duyet/tu choi dieu chinh cong, xac nhan ky luong, khoa ky luong.
4. **Chuan hoa cong thuc Payroll (`backend/src/workflowLogic.ts`, `backend/src/server.ts`, `frontend/src/components/PayrollSummariesPage.tsx`)**:
   - Sua loi cong trung gio tang ca: `totalPayableHours = workedHours + paidLeaveHours` (vi `workedHours` da bao gom `overtimeHours`).
   - `countBusinessDays` su dung `workSchedules[0].workDays` thay vi mac dinh T2-T6.
5. **So lieu Dashboard thuc te (`backend/src/server.ts`, `frontend/src/components/Dashboard.tsx`)**:
   - `GET /api/dashboard` tra ve `pendingLeavesCount`, `totalEmployeesCount` va `unresolvedCount` theo dung pham vi quyen (Employee / Manager / HR / Payroll / Admin), loai bo cac so lieu gia hardcode tren `Dashboard.tsx`.
