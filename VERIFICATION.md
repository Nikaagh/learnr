# Student ID Verification System

## Overview

The Learnr platform includes an AI-powered student ID verification system that uses multimodal AI (GPT-4 Vision) to automatically verify student identities.

## Features

### Frontend (VerificationUpload Component)
- **File Upload Interface**: Drag-and-drop or click to upload student ID images
- **Image Preview**: Shows the uploaded image before submission
- **Real-time Feedback**: Loading states and error messages
- **Validation**: 
  - File type validation (images only)
  - File size limit (5MB)
  - Clear error messages for invalid uploads
- **Tips Section**: Provides guidance for best verification results
- **Responsive Design**: Dark theme with yellow accents matching the app

### Backend (Verification Endpoint)
- **Endpoint**: `POST /api/verify-student-id`
- **Authentication**: Requires JWT token
- **AI Processing**: Uses OpenAI GPT-4 Vision to:
  - Extract student name from ID
  - Extract student ID number from ID
  - Assess confidence level of extraction
- **Smart Matching**:
  - Fuzzy name matching (handles different name formats)
  - Exact student ID matching (after normalization)
  - 60% word overlap threshold for name matching
- **Database Update**: Automatically sets `is_verified = True` on successful verification

## API Usage

### Request
```http
POST /api/verify-student-id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "expected_name": "John Doe",
  "expected_student_id": "S12345678"
}
```

### Response (Success)
```json
{
  "verified": true,
  "message": "Student ID verified successfully!",
  "extracted_data": {
    "name": "John Doe",
    "student_id": "S12345678"
  }
}
```

### Response (Failed)
```json
{
  "verified": false,
  "message": "Verification failed. Name mismatch (Expected: John Doe, Found: Jane Smith)",
  "extracted_data": {
    "name": "Jane Smith",
    "student_id": "S12345678"
  }
}
```

### Response (Low Confidence)
```json
{
  "verified": false,
  "message": "Could not clearly read your ID. Poor image quality detected."
}
```

## Data Flow

1. **User uploads image** → Frontend (VerificationUpload.jsx)
2. **Convert to base64** → FileReader API
3. **Send to backend** → POST /api/verify-student-id
4. **Extract data** → OpenAI GPT-4 Vision
5. **Validate match** → Compare extracted vs expected data
6. **Update database** → Set is_verified = true
7. **Update UI** → Refresh profile, show verified badge

## Implementation Details

### Name Matching Algorithm
```python
def normalize(s):
    return ' '.join(s.lower().strip().split())

# Extract words from both names
extracted_words = set(extracted_name.split())
expected_words = set(expected_name.split())

# Calculate overlap percentage
overlap = len(extracted_words & expected_words)
threshold = max(len(extracted_words), len(expected_words))

# Match if >= 60% overlap
name_match = (overlap / threshold) >= 0.6
```

### Student ID Matching
- Normalized to lowercase
- Extra whitespace removed
- Must be exact match

### AI Prompt
The system uses a structured prompt to guide GPT-4 Vision:
- Requests JSON format output
- Asks for name, student_id, and confidence level
- Instructs to add explanatory notes for low confidence
- Handles various ID card formats and layouts

## Error Handling

1. **No image provided**: 400 Bad Request
2. **User not found**: 404 Not Found
3. **Invalid image format**: Frontend validation
4. **File too large (>5MB)**: Frontend validation
5. **AI extraction failed**: Detailed error message
6. **Low confidence**: Rejection with explanation
7. **Data mismatch**: Clear indication of what didn't match
8. **API errors**: Logged and generic error returned to user

## Security Considerations

- JWT authentication required
- Images processed in memory (not stored on disk)
- API key stored in environment variables
- User can only verify their own account
- Verification status persisted in database

## Testing

To test the verification system:

1. **Set up OpenAI API key** in `.env`:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```

2. **Create a test user** with known name and student ID

3. **Prepare a test image**:
   - Use a real student ID (with permission)
   - Or create a mock ID with clear text
   - Ensure good lighting and readability

4. **Upload through the UI**:
   - Log in as the test user
   - Go to Profile page
   - Upload the ID image
   - Check verification status

5. **Monitor logs** for detailed AI responses

## Configuration

### Environment Variables
```bash
OPENAI_API_KEY=sk-...  # Required for verification
```

### Model Selection
Currently using `gpt-4o` (GPT-4 Omni) which includes vision capabilities. Can be changed in `routes.py`:
```python
model="gpt-4o"  # or "gpt-4-vision-preview"
```

### Token Limits
- Max tokens set to 500 for extraction response
- Sufficient for JSON response with name, ID, and notes

## Future Enhancements

- [ ] Store verification history (VerificationAttempt model)
- [ ] Admin review for disputed verifications
- [ ] Support for multiple ID formats (international students)
- [ ] Expiry date extraction and validation
- [ ] Face matching with profile picture
- [ ] Batch verification for organizations
- [ ] Analytics dashboard for verification success rates
- [ ] Manual review queue for low-confidence cases

## Cost Considerations

- GPT-4 Vision API calls cost approximately $0.01-0.03 per verification
- Consider implementing:
  - Rate limiting (max attempts per user)
  - Caching successful verifications
  - Throttling during peak times
  - Budget alerts for API usage

## Troubleshooting

### "Could not parse verification response"
- Image quality too low
- Text not readable
- ID card format not recognized
- Try with better lighting or clearer image

### "Verification failed. Name mismatch"
- Check name format matches (First Last vs Last, First)
- Middle names might cause issues
- Special characters or accents
- Try with full name as it appears on ID

### "Student ID mismatch"
- Ensure exact ID number is entered in profile
- Check for hyphens, spaces, or prefixes
- Case doesn't matter (normalized)

### API Errors
- Verify OPENAI_API_KEY is set correctly
- Check OpenAI account has credits
- Monitor rate limits
- Check backend logs for detailed errors
