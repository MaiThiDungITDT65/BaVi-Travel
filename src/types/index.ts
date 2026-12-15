export type DestinationCategory = 'nature' | 'heritage' | 'experience';
export interface Destination { id: string; slug: string; name: string; category: DestinationCategory; description: string; image_url?: string; parent_id?: string; address?: string; latitude?: number; longitude?: number; opening_hours?: string; last_entry?: string; adult_price?: number; child_price?: number; student_price?: number; parking_fee?: number; duration_minutes?: number; interests?: string[]; suitable_for?: string[]; difficulty?: string; accessibility?: string; season?: string; weather_condition?: string; reservation_required?: boolean; transport_allowed?: string[]; contact?: string; source_url?: string; last_updated?: string; qr_available?: boolean; }
export interface Article { id:string; slug:string; title:string; body:string[]; date?:string; image_url?:string; }
export interface TravelPreferences { companion:string; adults:number; children:number; duration:'half-day'|'one-day'|'two-days'|'three-days'; departureDate?:string; budgetPerPerson?:number; interests:string[]; transport:string; origin:string; style:string; accommodation?:string; }
export interface ItineraryStop { destinationId?:string; start:string; end:string; label:string; estimatedCost?:number; }
export interface Itinerary { id:string; name:string; duration:TravelPreferences['duration']; stops:ItineraryStop[]; }
export interface UserProfile { id:string; displayName:string; createdAt:string; }
export interface Stamp { id:string; destinationId:string; name:string; }
export interface CheckIn { stampId:string; date:string; photo?:string; memory?:string; review?:string; }
export interface Passport { userId:string; checkIns:CheckIn[]; }
export interface GameResult { gameId:string; bestReward:number; bestScore:number; }
export interface RewardTransaction { id:string; reason:string; amount:number; createdAt:string; }
export interface Voucher { id:string; title:string; cost:number; code?:string; expiresAt?:string; }
export interface Product { id:string; slug:string; name:string; category:string; price:number; stock:number; image_url?:string; }
export interface CartItem { productId:string; quantity:number; }
export interface DemoOrder { id:string; items:CartItem[]; total:number; createdAt:string; status:'demo'; }
