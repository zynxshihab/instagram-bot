import os
import json
import time
import random
import logging
from instagrapi import Client
from instagrapi.exceptions import LoginRequired, ClientError

# Configuration
SESSION_FILE = "session.json"
COOKIES_FILE = "cookies.json"

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def login():
    cl = Client()
    
    if os.path.exists(COOKIES_FILE):
        logging.info("🔄 Reading data from cookies.json...")
        try:
            with open(COOKIES_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            
            cookies_dict = {}
            
            if isinstance(data, list):
                for cookie in data:
                    if isinstance(cookie, dict) and "name" in cookie and "value" in cookie:
                        cookies_dict[cookie["name"]] = cookie["value"]
            elif isinstance(data, dict):
                if "instagram" in data and isinstance(data["instagram"], list):
                    for cookie in data["instagram"]:
                        if isinstance(cookie, dict) and "name" in cookie and "value" in cookie:
                            cookies_dict[cookie["name"]] = cookie["value"]
                elif "cookies" in data and isinstance(data["cookies"], list):
                    for cookie in data["cookies"]:
                        if isinstance(cookie, dict) and "name" in cookie and "value" in cookie:
                            cookies_dict[cookie["name"]] = cookie["value"]
                else:
                    cookies_dict = data
                    
            if not cookies_dict:
                raise ValueError("No valid cookies found in cookies.json.")

            sessionid = cookies_dict.get("sessionid")
            if not sessionid:
                raise ValueError("'sessionid' not found in cookies.json!")

            cl.login_by_sessionid(sessionid)
            cl.dump_settings(SESSION_FILE)
            logging.info("✅ Login successful using cookies.json!")
            
        except Exception as e:
            logging.error(f"❌ Failed to login using cookies.json: {e}")
            return None
            
    elif os.path.exists(SESSION_FILE):
        logging.info("🔄 Logging in from previous session (session.json)...")
        try:
            cl.load_settings(SESSION_FILE)
            cl.get_timeline_feed()
            logging.info("✅ Login successful using session file.")
        except Exception:
             logging.error("❌ Session expired. Please check cookies.json.")
             return None
    else:
        logging.error("❌ Neither cookies.json nor session.json found!")
        return None
        
    return cl

def handle_command(cl, thread_id, message_text, sender_name):
    """Process commands and reply in English"""
    text = message_text.lower().strip()
    
    if not text.startswith("!"):
        return

    command = text[1:].split()[0] 
    
    if command == "ping":
        cl.direct_send(f"🏓 Pong! I am online, {sender_name}.", thread_ids=[thread_id])
        
    elif command == "help" or command == "start":
        help_text = (
            "🤖 **Bot Commands:**\n\n"
            "👉 `!ping` - Check bot status\n"
            "👉 `!help` - Show this menu\n"
            "👉 `!info` - Bot information\n"
            "👉 `!time` - Get current time"
        )
        cl.direct_send(help_text, thread_ids=[thread_id])
        
    elif command == "info":
        cl.direct_send("ℹ️ This is an Instagram bot built with Python and instagrapi, using a cookie-based login system.", thread_ids=[thread_id])
        
    elif command == "time":
        current_time = time.strftime("%I:%M %p, %d-%b-%Y")
        cl.direct_send(f"🕒 Current Time: {current_time}", thread_ids=[thread_id])

def main():
    cl = login()
    if not cl:
        return

    logging.info("🚀 Bot is up and running. Waiting for messages...")
    
    processed_messages = set()
    
    while True:
        try:
            threads = cl.direct_threads(amount=10)
            
            for thread in threads:
                messages = cl.direct_messages(thread.id, amount=5)
                
                # Create a dictionary to map user IDs to usernames for this thread
                user_map = {user.pk: user.username for user in thread.users}
                
                for msg in reversed(messages):
                    if msg.user_id != cl.user_id and msg.id not in processed_messages:
                        processed_messages.add(msg.id)
                        
                        # Get sender name using the map, fallback to "Unknown" if not found
                        sender_name = user_map.get(msg.user_id, "Unknown")
                        
                        if msg.text:
                            logging.info(f"📩 New message [{sender_name}]: {msg.text}")
                            handle_command(cl, thread.id, msg.text, sender_name)
                            
            time.sleep(random.randint(10, 20))
            
        except LoginRequired:
            logging.error("❌ Session expired.")
            time.sleep(60)
        except ClientError as e:
            logging.error(f"API Error: {e}")
            time.sleep(60)
        except Exception as e:
            logging.error(f"Unknown Error: {e}")
            time.sleep(30)

if __name__ == "__main__":
    main()