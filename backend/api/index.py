import sys
import os
from mangum import Mangum

# Add the parent directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from app.main import app

# Use Mangum to wrap FastAPI for serverless deployment
handler = Mangum(app)
