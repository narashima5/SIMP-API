import { Router, Response } from 'express';
import { protect, AuthenticatedRequest } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';
import { FileMetadata } from '../models/FileMetadata';
import { Student } from '../models/Student';

const router = Router();

router.post('/', protect, upload.single('file'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Please upload a file' });
      return;
    }

    const { category } = req.body;
    if (!category || !['resume', 'offer_letter', 'completion_certificate'].includes(category)) {
      res.status(400).json({ success: false, message: 'Invalid or missing file category' });
      return;
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    // Create file metadata record
    const metadata = await FileMetadata.create({
      user: req.user!.id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      category,
      url: fileUrl,
    });

    // If student, let's update their model fields accordingly
    if (req.user!.role === 'student') {
      const student = await Student.findOne({ user: req.user!.id });
      if (student) {
        if (category === 'resume') {
          student.resumeUrl = fileUrl;
          await student.save();
        }
        // Offer Letter or Completion Certificate can also be updated on the student schema if fields existed, 
        // but since we only have resumeUrl on the model, we track offer letter and completion certificate 
        // via FileMetadata queries in dashboards.
      }
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: metadata,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'File upload failed',
    });
  }
});

export default router;
