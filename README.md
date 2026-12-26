<div align="center">

<img src="https://private-us-east-1.manuscdn.com/user_upload_by_module/session_file/310519664159583701/VNvBhxgtEnGkemep.png?Expires=1798228691&Signature=WFTyDmTOdGUF7Yx3eIEEIOGzMDHAHo58cbTWYgSGL~e9OCpEq5O1pN6E1K9Klj8U2cWdZPSMOmidEGffuvcKh5IA6nmjJxkXZ1UlnrvMN3es7p~vlYx2GMXK0ba~3er~th35NJ2r2c~r3GqjfxFjKwTEXGjBAGMM6q0z~fwsY2hQi-GwAatbERF0ZY0Sc3iop8c9aWAehnelCin3pCMdLTIQhqUppa-AOflXkNyM3q5lp-3xtxXameXu96OSg40idZa6pmuqA2DGqY7J7p4YqKcUVtcI7~eucQn~X38qEJ4MqdJkB8xsZkXLpM8k1Cph5~2zpAUEXTr6RD4~u25X6w__&Key-Pair-Id=K10M74EMLURLMC" alt="0% Code Breaker logo" width="220" />

<h2>0% Code Breaker</h2>

<img src="https://readme-typing-svg.demolab.com?font=Arial&weight=500&size=18&duration=2800&pause=900&color=20C878&center=true&vCenter=true&width=480&lines=Pair+your+WhatsApp+session;Auto-connect+and+get+started;Next-generation+WhatsApp+automation" alt="Pair your WhatsApp session · Auto-connect · Next-generation automation" />

<br><br>

<a href="https://heroku.com/deploy?template=https://github.com/dark-saints/0-code-breaker">
  <img src="https://www.herokucdn.com/deploy/button.svg" alt="Deploy to Heroku" />
</a>

<br><br>

<a href="https://updatedjunecodebreaker-ba69b26ed546.herokuapp.com/">
  <img src="https://img.shields.io/badge/PAIR%20YOUR%20WHATSAPP%20SESSION-20C878?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Pair your WhatsApp session" />
</a>

<br><br>

<a href="https://wa.me/254794648028">
  <img src="https://img.shields.io/badge/CONTACT%20THE%20DEVELOPER-111111?style=for-the-badge&logo=whatsapp&logoColor=20C878" alt="Contact the developer on WhatsApp" />
</a>

</div>

The pairing site supports up to **3 linked device sessions per WhatsApp number**. Sessions use separate authentication and command settings. Pairing allows up to 5 attempts per phone number every 15 minutes; expired, unregistered pairing attempts are cleaned up automatically. For a hosted multi-user deployment, point `SESSION_STORE_PATH` at persistent storage so linked sessions survive restarts and redeploys.

Use `.sessioncmd list` to see each session's disabled commands. Manage a session with `.sessioncmd device-2 disable kick remove` or `.sessioncmd device-2 enable kick` (replace `device-2` with the session label shown by the list command). These settings are stored with that device session. Each session processes commands independently and can send its own reply; if the same command is enabled on multiple sessions, each may reply. Disable commands on sessions that should not handle them. Duplicate message deliveries are suppressed within each session. Temporary connection drops reconnect automatically; a logged-out session is deleted and must be paired again.
