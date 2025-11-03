flowchart TD
    User[User] -->|Sign In| AuthAPI[Auth API]
    AuthAPI -->|Auth Success| Dashboard[Dashboard]
    Dashboard --> AgentUI[Agent Management]
    AgentUI -->|Configure Agent| AgentAPI[Agent API]
    AgentAPI -->|Store Config| DB[PostgreSQL DB]
    AgentAPI -->|Launch Agent| Runner[Agent Runner Service]
    Runner -->|Fetch Market Data| MarketData[Market Data Service]
    MarketData --> Runner
    Runner -->|Execute Trade| TradeExec[Trade Execution API]
    TradeExec --> DB
    Runner -->|Publish Updates| RealTime[WebSocket Service]
    RealTime --> Dashboard