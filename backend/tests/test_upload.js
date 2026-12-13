jest.mock('../src/utils/cloudinary', () => ({
  uploadToCloudinary: jest.fn(),
}));

const request = require('supertest');
const { app } = require('../server');
const { uploadToCloudinary } = require('../src/utils/cloudinary');

const fs = require('fs');
const os = require('os');
const path = require('path');

const MB = 1024 * 1024;

const tempFile = (name, size) => {
  const filePath = path.join(os.tmpdir(), name);
  fs.writeFileSync(filePath, Buffer.alloc(size || 100));
  return filePath;
};

describe('POST /api/v2/event/upload-image', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up any leftover temp files
    ['test-image.png', 'test-image.webp', 'document.txt', 'big-image.png'].forEach((name) => {
      try {
        fs.unlinkSync(path.join(os.tmpdir(), name));
      } catch {}
    });
  });

  it('should upload a valid JPEG/PNG/WebP image and return imageUrl', async () => {
    uploadToCloudinary.mockResolvedValue({
      secure_url: 'https://res.cloudinary.com/demo/image/upload/Ticket_booking/abc123.png',
    });

    const file = tempFile('test-image.png');
    const res = await request(app)
      .post('/api/v2/event/upload-image')
      .attach('image', file);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.imageUrl).toBe(
      'https://res.cloudinary.com/demo/image/upload/Ticket_booking/abc123.png'
    );
    expect(uploadToCloudinary).toHaveBeenCalledTimes(1);
    const [buffer, folder] = uploadToCloudinary.mock.calls[0];
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(folder).toBe('Ticket_booking');
  });

  it('should accept webp images', async () => {
    uploadToCloudinary.mockResolvedValue({ secure_url: 'https://res.cloudinary.com/demo/image/upload/Ticket_booking/def.webp' });
    const file = tempFile('test-image.webp');
    const res = await request(app)
      .post('/api/v2/event/upload-image')
      .attach('image', file);
    expect(res.status).toBe(200);
    expect(res.body.imageUrl).toBe('https://res.cloudinary.com/demo/image/upload/Ticket_booking/def.webp');
  });

  it('should return 400 when no file is uploaded', async () => {
    const res = await request(app).post('/api/v2/event/upload-image');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Please upload an image');
    expect(uploadToCloudinary).not.toHaveBeenCalled();
  });

  it('should reject non-image file types', async () => {
    const file = tempFile('document.txt');
    const res = await request(app)
      .post('/api/v2/event/upload-image')
      .attach('image', file);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Only JPEG, PNG and WebP images are allowed');
    expect(uploadToCloudinary).not.toHaveBeenCalled();
  });

  it('should reject files larger than 5 MB', async () => {
    const file = tempFile('big-image.png', 6 * MB);
    const res = await request(app)
      .post('/api/v2/event/upload-image')
      .attach('image', file);
    expect(res.status).toBe(400);
    expect(uploadToCloudinary).not.toHaveBeenCalled();
  });

  it('should return 502 when Cloudinary upload fails', async () => {
    uploadToCloudinary.mockRejectedValue(new Error('Upload failed'));
    const file = tempFile('test-image.png');
    const res = await request(app)
      .post('/api/v2/event/upload-image')
      .attach('image', file);
    expect(res.status).toBe(500);
  });
});
