import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../state/useStore';
import toast from 'react-hot-toast';

let socket: Socket | null = null;

export function useSocketListener() {
  const { updateOrder } = useStore();

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3002';
    socket = io(socketUrl, {
      transports: ['websocket'],
      reconnectionDelay: 1000,
      reconnection: true,
      reconnectionAttempts: 10,
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket?.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('orderUpdate', (data: any) => {
      console.log('Order update received:', data);

      updateOrder(data.orderId, {
        status: data.status,
        txHash: data.txHash,
      });

      if (data.status === 'confirmed') {
        toast.success('Purchase Confirmed! Transaction verified on-chain', { duration: 5000 });
      } else if (data.status === 'failed') {
        toast.error('Transaction failed');
      }
    });

    return () => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    };
  }, [updateOrder]);
}
