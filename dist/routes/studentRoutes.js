"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const studentController_js_1 = require("../controllers/studentController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const roleMiddleware_js_1 = require("../middleware/roleMiddleware.js");
const router = (0, express_1.Router)();
router.use(authMiddleware_js_1.protect);
router.use((0, roleMiddleware_js_1.authorize)('student'));
router.route('/profile')
    .get(studentController_js_1.getProfile)
    .put(studentController_js_1.updateProfile);
router.get('/internships', studentController_js_1.getStudentInternships);
router.post('/apply', studentController_js_1.applyInternship);
router.get('/applications', studentController_js_1.getApplicationsStatus);
router.delete('/application/:id', studentController_js_1.withdrawApplication);
router.post('/report', studentController_js_1.submitProgressReport);
router.put('/report/:id', studentController_js_1.updateProgressReport);
router.get('/reports', studentController_js_1.getStudentReports);
router.get('/documents', studentController_js_1.getStudentDocuments);
exports.default = router;
