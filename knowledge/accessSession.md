## How to access the session on both client and server components

### Server components

Simply import the auth function from @/auth, then  
you can invoke it as follows :

> const session = auth()

on the first line of your server component.
You can then access session.user._attribute_.

### Client Components

Simply import the useSession hook and invoke it as follows :

> const session = useSession()

The session is stored in the _data_ attribute of the retrieved session object
