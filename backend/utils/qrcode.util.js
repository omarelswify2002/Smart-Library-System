// QR Code generation utility
// We'll use a simple data URL approach for QR codes

exports.generateQRCode = async (data) => {
  try {
    // For production, you would use a library like 'qrcode'
    // For now, we'll return a placeholder or use an API
    const QRCode = require('qrcode');
    
    const qrCodeDataURL = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 1
    });
    
    return qrCodeDataURL;
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

exports.generateBookQRData = (bookId, bookTitle) => {
  return JSON.stringify({
    type: 'book',
    id: bookId,
    title: bookTitle,
    url: `${process.env.FRONTEND_URL}/books/${bookId}`
  });
};

