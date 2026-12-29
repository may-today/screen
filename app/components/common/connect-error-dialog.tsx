import { useStore } from '@nanostores/react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { $connectErrorMessage } from '~/stores/connect'

export function ConnectErrorDialog() {
  const message = useStore($connectErrorMessage)

  return (
    <Dialog open={!!message} onOpenChange={() => $connectErrorMessage.set(null)} closeOnOutsidePress={false}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>连接失败</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
