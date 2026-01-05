export interface Envelope {
    Type: string;
    Data: any;
}

// --- Login ---
export interface LoginRequest {
    Type: "Login";
    Data: {
        LoginId: string;
        Password: string;
    };
}

export interface LoginResponse {
    Type: "Login";
    Data: {
        Error?: string; // Blank on success
        LoginId: string;
        Version: string;
        Xchgs: string;
    };
}

// --- Heartbeat / Info ---
export interface InfoRequest {
    Type: "Info";
    Data: {
        InfoType: "HB"; // Heartbeat
        InfoMsg: string;
    };
}

export interface InfoResponse {
    Type: "Info";
    Data: {
        InfoType: string; // Error, Warning, XchgMsg, BrkMsg, HB
        InfoMsg: string;
    };
}

// --- Subscription (Token Request) ---
export interface QuoteItem {
    Xchg: string;
    Tkn: string;
    Symbol: string;
}

export interface TokenRequest {
    Type: "TokenRequest";
    Data: {
        SubType: boolean; // true = Subscribe, false = Unsubscribe
        FeedType: number; // 1 = MarketData, 2 = Depth, 3 = SnapQuote
        quotes: QuoteItem[];
    };
}

// --- Data Packets ---
export interface MarketData {
    Type: "MarketData";
    Data: {
        Xchg: string;
        Tkn: string;
        Symbol: string;
        LTP: number;
        LTQ: number;
        LTT: string; // HH:mm:ss
        ATP: number;
        Vol: number; // TTQ
        // ... Add other fields as needed (OI, High, Low, etc.)
    };
}

export interface DepthItem {
    BP: number; // Bid Price
    BQ: number; // Bid Qty
    SP: number; // Sell Price
    SQ: number; // Sell Qty
    BO: number; // Bid Orders
    SO: number; // Sell Orders
}

export interface DepthData {
    Type: "Depth";
    Data: {
        Xchg: string;
        Tkn: string;
        Depths: DepthItem[];
    };
}
