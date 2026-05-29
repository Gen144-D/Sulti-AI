from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.conversation import Conversation, Message
from app.schemas.conversation import (
    ConversationCreate, ConversationResponse, ConversationListItem,
    ChatRequest, ChatResponse, MessageResponse,
)
from app.core.auth import get_current_user
from app.core.llm import llm_service
from app.core.progress import progress_service

router = APIRouter(prefix="/conversations", tags=["conversations"])


@router.get("/", response_model=list[ConversationListItem])
def list_conversations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conversations = db.query(Conversation).filter(
        Conversation.user_id == user.id
    ).order_by(Conversation.updated_at.desc()).all()

    result = []
    for conv in conversations:
        last_msg = db.query(Message).filter(
            Message.conversation_id == conv.id
        ).order_by(Message.created_at.desc()).first()
        msg_count = db.query(Message).filter(
            Message.conversation_id == conv.id
        ).count()
        result.append(ConversationListItem(
            id=conv.id,
            title=conv.title,
            message_count=msg_count,
            last_message_at=last_msg.created_at if last_msg else None,
            created_at=conv.created_at,
        ))
    return result


@router.post("/", response_model=ConversationResponse)
def create_conversation(data: ConversationCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = Conversation(
        user_id=user.id,
        title=data.title or "New Conversation",
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv


@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_conversation(conversation_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == user.id,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.post("/chat", response_model=ChatResponse)
def chat(data: ChatRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.conversation_id:
        conv = db.query(Conversation).filter(
            Conversation.id == data.conversation_id,
            Conversation.user_id == user.id,
        ).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conv = Conversation(user_id=user.id, title=data.message[:50])
        db.add(conv)
        db.commit()
        db.refresh(conv)

    history = db.query(Message).filter(
        Message.conversation_id == conv.id
    ).order_by(Message.created_at).all()

    history_dicts = [{"role": m.role, "content": m.content} for m in history]

    user_msg = Message(conversation_id=conv.id, role="user", content=data.message)
    db.add(user_msg)

    result = llm_service.chat(data.message, history_dicts, user.proficiency_level)

    assistant_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=result["reply"],
        correction=result.get("correction"),
        grammar_note=result.get("grammar_note"),
        cultural_note=result.get("cultural_note"),
    )
    db.add(assistant_msg)
    conv.updated_at = __import__("datetime").datetime.utcnow()
    db.commit()
    db.refresh(assistant_msg)

    progress_service.update_streak(user, db)
    progress_service.check_conversation_achievements(user, db)

    return ChatResponse(
        reply=result["reply"],
        correction=result.get("correction"),
        grammar_note=result.get("grammar_note"),
        cultural_note=result.get("cultural_note"),
        conversation_id=conv.id,
    )
